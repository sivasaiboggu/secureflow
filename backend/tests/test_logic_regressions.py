"""Regression coverage through the API and the services behind it."""
from contextlib import nullcontext
from datetime import datetime, timedelta
from importlib.util import find_spec
from pathlib import Path
import base64
import re
import runpy
from types import SimpleNamespace
from unittest.mock import Mock, patch

from fastapi.testclient import TestClient
import numpy as np
import pytest
from sqlalchemy import create_engine, event, inspect, text
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.deps import get_current_user
from app.compliance.checker import compliance_engine
from app.config import database
from app.config.database import Base, get_db
from app.config.settings import settings
from app.database.models import CloudAccount, ComplianceCheck, Organization, Remediation, Scan, Vulnerability
from app.ml import risk_forecaster
from app.remediation.terraform_generator import tf_generator
from app.scanners.aws.s3 import S3Scanner
from app.scanners.aws.vpc_scanner import VPCScanner
from app.services.analytics_service import analytics_service

BASE = datetime(2026, 10, 1)
API = "/api/v1"


@pytest.fixture
def api():
    from app.main import app

    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        db.add(Organization(id="org", name="Test organization"))
        db.add(CloudAccount(id="primary", name="Primary", provider="aws", organization_id="org",
                            credentials={"scan_mode": "demo"}, created_at=BASE))
        db.commit()
        app.dependency_overrides[get_db] = lambda: db
        app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(
            organization_id="org", email="analyst@example.com"
        )
        try:
            client = TestClient(app)
            yield client, db
        finally:
            client.close()
            app.dependency_overrides.clear()
    engine.dispose()


def test_login_throttles_repeated_attempts_and_exempts_probes(api, monkeypatch):
    original_client, _ = api
    app = original_client.app
    monkeypatch.setattr(settings, "RATE_LIMIT_PER_MINUTE", 2)
    clock = Mock(return_value=100_000_000.0)
    monkeypatch.setattr("app.core.middleware.monotonic", clock, raising=False)
    ready_session = Mock()
    monkeypatch.setattr("app.config.database.SessionLocal", lambda: ready_session)
    client = TestClient(app, client=("192.0.2.1", 12345))
    other = TestClient(app, client=("192.0.2.2", 12345))
    data = {"username": "missing@example.com", "password": "wrong password"}
    url = f"{API}/auth/login"
    try:
        assert [client.post(url, data=data).status_code for _ in range(2)] == [400, 400]
        response = client.post(url, data=data)
        assert response.status_code == 429
        assert 1 <= int(response.headers["Retry-After"]) <= 60
        assert other.post(url, data=data).status_code == 400
        assert client.post(f"{API}/auth/refresh", json={"refresh_token": "invalid"}).status_code == 401
        for _ in range(3):
            assert client.get("/health").status_code == 200
            assert client.get("/ready").status_code == 200
        clock.return_value += 60
        assert client.post(url, data=data).status_code == 400
    finally:
        client.close()
        other.close()


def test_scan_with_unreadable_sealed_credentials_returns_503(api, monkeypatch):
    client, db = api
    monkeypatch.setenv("CLOUD_CREDENTIALS_KEY", base64.b64encode(b"a" * 32).decode())
    result = client.post(f"{API}/scans/cloud-accounts", json={
        "name": "AWS test connector", "provider": "aws",
        "credentials": {"aws_access_key_id": "test-access", "aws_secret_access_key": "test-secret"},
    })
    assert result.status_code == 200, result.text
    monkeypatch.setenv("CLOUD_CREDENTIALS_KEY", base64.b64encode(b"b" * 32).decode())
    result = client.post(f"{API}/scans", json={"cloud_account_id": result.json()["id"]})
    assert result.status_code == 503, result.text
    assert "test-secret" not in result.text
    assert db.query(Scan).count() == 0


def test_remediation_history_pages_by_save_time_then_id(api):
    client, db = api
    db.add(Scan(id="scan", cloud_account_id="primary", organization_id="org"))
    for plan_id, saved, discovered in [
        ("a-old", BASE, BASE + timedelta(days=1)),
        ("c-new", BASE + timedelta(days=2), BASE),
        ("b-new", BASE + timedelta(days=2), BASE),
        ("d-legacy", None, BASE - timedelta(days=1)),
    ]:
        db.add(Vulnerability(id=plan_id, scan_id="scan", resource_id=plan_id, resource_type="S3_BUCKET",
                             vulnerability_type="PUBLIC_ACCESS", severity="HIGH", title="Public access",
                             discovered_at=discovered))
        plan = Remediation(id=plan_id, vulnerability_id=plan_id, code="# Review plan")
        plan.created_at = saved
        db.add(plan)
    db.commit()
    for _ in range(2):
        pages = []
        for skip in (0, 2):
            result = client.get(f"{API}/remediation/history", params={"skip": skip, "limit": 2})
            assert result.status_code == 200, result.text
            pages.append([row["id"] for row in result.json()])
        assert pages == [["b-new", "c-new"], ["a-old", "d-legacy"]]


def test_scan_history_uses_id_to_break_timestamp_ties(api):
    client, db = api
    for scan_id in ("z-first-insert", "a-second-insert"):
        db.add(Scan(id=scan_id, cloud_account_id="primary", organization_id="org", created_at=BASE))
    db.commit()
    result = client.get(f"{API}/scans", params={"limit": 1})
    assert result.status_code == 200, result.text
    assert [row["id"] for row in result.json()] == ["a-second-insert"]


def test_pci_dss_scores_use_the_canonical_framework_key():
    assert compliance_engine.calculate_scores([
        {"framework": "PCI-DSS", "status": "PASS"},
        {"framework": "PCI-DSS 3.4", "status": "FAIL"},
    ]) == {"PCI_DSS": 50.0}


def test_forecast_clamps_each_prediction_and_the_feedback_window(tmp_path, monkeypatch):
    fake_torch = SimpleNamespace(tensor=Mock(), float32=object(), no_grad=nullcontext)
    monkeypatch.setattr(risk_forecaster, "torch", fake_torch)
    forecaster = risk_forecaster.RiskForecaster(str(tmp_path))
    forecaster.model = Mock(side_effect=[SimpleNamespace(item=lambda value=value: value)
                                        for value in [125.0, -8.0, 61.236] * 10])
    assert forecaster.forecast_next_30_days([75.0] * 7) == [100.0, 0.0, 61.24] * 10
    assert fake_torch.tensor.call_args_list[3].args[0][0][-3:] == [100.0, 0.0, 61.236]


def test_fit_rejects_short_history_before_creating_a_model(tmp_path):
    model_dir = tmp_path / "models"
    forecaster = risk_forecaster.RiskForecaster(str(model_dir))
    with pytest.raises(ValueError, match="at least 8"):
        forecaster.fit(np.full(7, 75.0))
    assert forecaster.model is None
    assert not model_dir.exists()


def test_generated_plans_mark_every_placeholder():
    with patch("boto3.Session") as session:
        aws = session.return_value.client.return_value
        aws.get_bucket_logging.return_value = {}
        aws.describe_flow_logs.return_value = {"FlowLogs": []}
        credentials = {"aws_access_key_id": "test", "aws_secret_access_key": "test"}
        s3 = S3Scanner("org", "primary", credentials)
        vpc = VPCScanner("org", "primary", credentials)
        plans = [
            (s3._check_logging("source-test-bucket")["terraform_fix"], ["REPLACE_WITH_LOG_BUCKET"]),
            (s3._gen_secure_policy_tf("source-test-bucket"), ["REPLACE_WITH_ACCOUNT_ID"]),
            (tf_generator.generate_vpc_flow_logs_fix("vpc-123abc"),
             ["REPLACE_WITH_ACCOUNT_ID", "REPLACE_WITH_REGION", "vpc-flow-logs-service-role", "vpc-flow-logs"]),
            (vpc._scan_vpc({"VpcId": "vpc-123abc"})[0]["terraform_fix"],
             ["REPLACE_WITH_ACCOUNT_ID", "vpc-flow-logs-service-role"]),
            (vpc.demo_findings()[-1]["terraform_fix"], ["REPLACE_WITH_LOG_BUCKET"]),
        ]
    for plan, tokens in plans:
        todo_lines = [line for line in plan.splitlines() if line.startswith("# TODO")]
        code = "\n".join(line for line in plan.splitlines() if not line.startswith("#"))
        tokens = set(tokens) | set(re.findall(r"REPLACE_WITH_[A-Z_]+", code))
        for token in tokens:
            assert token in code
            assert any(token in line for line in todo_lines), (token, plan)
        assert "YOUR_ACCOUNT" not in code
        assert ":account:" not in code


def test_cloud_accounts_lists_only_active_connectors_in_stable_order(api):
    client, db = api
    for account_id, active in [("z-active", True), ("inactive", False), ("a-active", True)]:
        db.add(CloudAccount(id=account_id, name=account_id, provider="aws", organization_id="org",
                            credentials={"scan_mode": "demo"}, created_at=BASE, is_active=active))
    db.commit()
    result = client.get(f"{API}/scans/cloud-accounts")
    assert result.status_code == 200, result.text
    assert [row["id"] for row in result.json()] == ["a-active", "primary", "z-active"]


@pytest.mark.parametrize("filters", [{"framework": "PCl-DDS"}, {"status": "warning"}])
def test_checks_reject_unknown_filters(api, filters):
    client, _ = api
    result = client.get(f"{API}/compliance/checks", params=filters)
    assert result.status_code == 400, result.text


def test_check_filter_accepts_both_pci_spellings(api):
    client, db = api
    db.add(Scan(id="scan", cloud_account_id="primary", organization_id="org", status="COMPLETED"))
    db.add(ComplianceCheck(id="pci", scan_id="scan", framework="PCI-DSS", status="FAIL",
                           control_id="3.4", title="Encryption", resource_id="bucket"))
    db.commit()
    for spelling in ("pci-dss", "pci_dss"):
        result = client.get(f"{API}/compliance/checks", params={"framework": spelling, "status": "fail"})
        assert result.status_code == 200, result.text
        assert [row["framework"] for row in result.json()] == ["PCI-DSS"]


def test_log_analysis_rejects_payload_over_10000_characters(api):
    client, _ = api
    url = f"{API}/vulnerabilities/analyze-log"
    assert client.post(url, json={"log_payload": "a" * 10_000}).status_code == 200
    result = client.post(url, json={"log_payload": "a" * 10_001})
    assert result.status_code == 422, result.text


def test_only_one_api_auth_dependency_module():
    assert find_spec("app.api.v1.dependencies") is None


def test_completed_scan_without_timestamp_sorts_last_and_is_omitted_from_forecast(api):
    client, db = api
    for scan_id, completed_at, passed in [("undated", None, 0), ("dated", BASE, 1)]:
        db.add(Scan(id=scan_id, cloud_account_id="primary", organization_id="org", status="COMPLETED",
                    completed_at=completed_at, passed_checks=passed, failed_checks=1 - passed))
        db.add(ComplianceCheck(id=scan_id, scan_id=scan_id, framework="CIS",
                               status="PASS" if passed else "FAIL", control_id="1", title="Control",
                               resource_id=scan_id))
    db.commit()
    statements = []

    def collect_sql(conn, cursor, statement, parameters, context, executemany):
        if "ORDER BY scans.completed_at" in statement:
            statements.append(statement)

    event.listen(db.bind, "before_cursor_execute", collect_sql)
    assert client.get(f"{API}/compliance/summary").json() == {"CIS": 100.0}
    assert any("completed_at DESC NULLS LAST" in sql for sql in statements)
    assert analytics_service.get_scan_pass_rates(db, "org") == [{"date": BASE.isoformat(), "score": 100.0}]
    assert any("completed_at ASC NULLS LAST" in sql for sql in statements)


def test_unknown_email_verifies_password_and_returns_same_login_error(api):
    from app.api.v1.endpoints import auth

    client, _ = api
    registered = client.post(f"{API}/auth/register", json={
        "email": "founder@example.com", "password": "Test password 123", "full_name": "Test Founder",
        "organization_name": "Test organization",
    })
    assert registered.status_code == 201, registered.text
    with patch.object(auth, "verify_password", wraps=auth.verify_password) as verify:
        errors = [client.post(f"{API}/auth/login", data={"username": email, "password": "wrong password"})
                  for email in ("founder@example.com", "missing@example.com")]
        assert verify.call_count == 2
        assert all(call.args[0] == "wrong password" for call in verify.call_args_list)
    assert [result.status_code for result in errors] == [400, 400]
    assert errors[0].json() == errors[1].json()


def test_direct_run_uses_package_import_path():
    with patch("uvicorn.run") as run:
        runpy.run_path(str(Path(__file__).parents[1] / "app/main.py"), run_name="__main__")
    assert run.call_args.args == ("app.main:app",)


def test_existing_remediation_table_is_upgraded_without_overwriting_rows(monkeypatch):
    engine = create_engine("sqlite://")
    monkeypatch.setattr(database, "engine", engine)
    try:
        Base.metadata.create_all(engine)
        with engine.begin() as conn:
            if "created_at" in {column["name"] for column in inspect(conn).get_columns("remediations")}:
                conn.execute(text("ALTER TABLE remediations DROP COLUMN created_at"))
            conn.execute(text(
                "INSERT INTO remediations (id, vulnerability_id, code) "
                "VALUES ('legacy', 'finding', '# Existing plan')"
            ))
        database.initialize_schema()
        database.initialize_schema()
        with Session(engine) as db:
            legacy = db.get(Remediation, "legacy")
            assert legacy.created_at is None
            assert legacy.code == "# Existing plan"
    finally:
        engine.dispose()


def test_saving_review_plan_records_creation_time_without_marking_it_executed(api):
    client, db = api
    db.add(Scan(id="scan", cloud_account_id="primary", organization_id="org"))
    db.add(Vulnerability(id="finding", scan_id="scan", resource_id="bucket", resource_type="S3_BUCKET",
                         vulnerability_type="PUBLIC_ACCESS", severity="HIGH", title="Public access",
                         terraform_fix="# Review plan"))
    db.commit()
    result = client.post(f"{API}/remediation/apply", json={"vulnerability_id": "finding"})
    assert result.status_code == 200, result.text
    plan = db.get(Remediation, result.json()["id"])
    assert plan.created_at is not None
    assert plan.executed_at is None
    assert plan.status == "PENDING"


def test_forecast_counts_null_passes_as_zero_for_dated_legacy_rows(api):
    _, db = api
    db.add(Scan(id="legacy", cloud_account_id="primary", organization_id="org", status="COMPLETED",
                completed_at=BASE, failed_checks=1))
    db.flush()
    db.execute(text("UPDATE scans SET passed_checks = NULL WHERE id = 'legacy'"))
    db.commit()
    assert analytics_service.get_scan_pass_rates(db, "org") == [{"date": BASE.isoformat(), "score": 0.0}]

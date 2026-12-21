"""The triage trail for one finding: who changed it, when, and from what."""
from datetime import datetime

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.deps import get_current_user
from app.config.database import Base, get_db
from app.database.models import AuditLog, CloudAccount, Organization, Scan, Vulnerability

BASE = datetime(2026, 12, 1)
API = "/api/v1"


@pytest.fixture
def api():
    from app.main import app

    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        db.add(Organization(id="org", name="Test organization"))
        db.add(Organization(id="other-org", name="Another organization"))
        db.add(CloudAccount(id="primary", name="Primary", provider="aws", organization_id="org",
                            credentials={"scan_mode": "demo"}, created_at=BASE))
        db.add(CloudAccount(id="foreign", name="Foreign", provider="aws", organization_id="other-org",
                            credentials={"scan_mode": "demo"}, created_at=BASE))
        db.add(Scan(id="scan", cloud_account_id="primary", organization_id="org", status="COMPLETED", started_at=BASE))
        db.add(Scan(id="foreign-scan", cloud_account_id="foreign", organization_id="other-org", status="COMPLETED", started_at=BASE))
        db.add_all([
            Vulnerability(id="v-1", scan_id="scan", resource_id="bucket-1", resource_type="S3_BUCKET",
                          vulnerability_type="PUBLIC_ACCESS", severity="CRITICAL", cvss_score=9.5,
                          title="Public bucket", status="OPEN"),
            Vulnerability(id="v-foreign", scan_id="foreign-scan", resource_id="bucket-9", resource_type="S3_BUCKET",
                          vulnerability_type="PUBLIC_ACCESS", severity="HIGH", cvss_score=7.0,
                          title="Foreign bucket", status="OPEN"),
        ])
        db.commit()
        app.dependency_overrides[get_db] = lambda: db
        app.dependency_overrides[get_current_user] = lambda: __import__("types").SimpleNamespace(
            id="user-1", organization_id="org", email="analyst@example.com"
        )
        try:
            client = TestClient(app)
            yield client, db
        finally:
            client.close()
            app.dependency_overrides.clear()
    engine.dispose()


def test_history_lists_status_changes_newest_first_with_actor_and_transition(api):
    client, db = api
    first = client.patch(f"{API}/vulnerabilities/v-1/triage", json={"status": "IN_PROGRESS", "expected_status": "OPEN"})
    assert first.status_code == 200, first.text
    second = client.patch(f"{API}/vulnerabilities/v-1/triage", json={"status": "REMEDIATED", "expected_status": "IN_PROGRESS"})
    assert second.status_code == 200, second.text

    response = client.get(f"{API}/vulnerabilities/v-1/history")
    assert response.status_code == 200, response.text
    history = response.json()
    assert [entry["to"] for entry in history] == ["REMEDIATED", "IN_PROGRESS"]
    assert [entry["from"] for entry in history] == ["IN_PROGRESS", "OPEN"]
    assert all(entry["action"] == "UPDATE_VULNERABILITY_STATUS" for entry in history)
    assert all(entry["by"] == "analyst@example.com" for entry in history)
    assert all(entry["at"] for entry in history)


def test_history_includes_an_assignment_and_a_finding_with_none_is_empty(api):
    client, db = api
    db.add(AuditLog(user_id="user-1", email="lead@example.com", organization_id="org",
                    action="ASSIGN_VULNERABILITY",
                    details={"vulnerability_id": "v-1", "assigned_to": "owner@example.com"},
                    timestamp=BASE))
    db.add(Vulnerability(id="v-quiet", scan_id="scan", resource_id="i-1", resource_type="EC2_INSTANCE",
                         vulnerability_type="IMDS", severity="LOW", cvss_score=2.0, title="IMDSv1", status="OPEN"))
    db.commit()

    history = client.get(f"{API}/vulnerabilities/v-1/history").json()
    assert history[0]["action"] == "ASSIGN_VULNERABILITY"
    assert history[0]["assigned_to"] == "owner@example.com"
    assert history[0]["by"] == "lead@example.com"

    # A finding nobody has touched has an empty trail, not a fabricated one.
    assert client.get(f"{API}/vulnerabilities/v-quiet/history").json() == []


def test_history_never_shows_another_tenants_finding(api):
    client, db = api
    db.add(AuditLog(user_id="other", email="other@example.com", organization_id="other-org",
                    action="UPDATE_VULNERABILITY_STATUS",
                    details={"vulnerability_id": "v-foreign", "old_status": "OPEN", "new_status": "IGNORED"},
                    timestamp=BASE))
    db.commit()
    response = client.get(f"{API}/vulnerabilities/v-foreign/history")
    assert response.status_code == 404
    assert "Foreign bucket" not in response.text and "other@example.com" not in response.text
    assert client.get(f"{API}/vulnerabilities/does-not-exist/history").status_code == 404

"""The scan report download: content, ordering, filename and tenant scope."""
from datetime import datetime

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.deps import get_current_user
from app.config.database import Base, get_db
from app.database.models import CloudAccount, ComplianceCheck, Organization, Scan, Vulnerability

BASE = datetime(2026, 10, 1)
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
        db.commit()
        app.dependency_overrides[get_db] = lambda: db
        app.dependency_overrides[get_current_user] = lambda: __import__("types").SimpleNamespace(
            organization_id="org", email="analyst@example.com"
        )
        try:
            client = TestClient(app)
            yield client, db
        finally:
            client.close()
            app.dependency_overrides.clear()
    engine.dispose()


def seed_scan(db, scan_id="scan", org="org", account="primary"):
    db.add(Scan(id=scan_id, cloud_account_id=account, organization_id=org,
                status="COMPLETED", passed_checks=1, failed_checks=1, started_at=BASE))
    db.add_all([
        Vulnerability(id="v-low", scan_id=scan_id, resource_id="i-1", resource_type="EC2_INSTANCE",
                      vulnerability_type="IMDS", severity="LOW", cvss_score=2.0, title="IMDSv1", status="OPEN"),
        Vulnerability(id="v-crit", scan_id=scan_id, resource_id="bucket-1", resource_type="S3_BUCKET",
                      vulnerability_type="PUBLIC_ACCESS", severity="CRITICAL", cvss_score=9.5, title="Public bucket", status="OPEN"),
        Vulnerability(id="v-high", scan_id=scan_id, resource_id="bucket-2", resource_type="S3_BUCKET",
                      vulnerability_type="NO_ENCRYPTION", severity="HIGH", cvss_score=7.0, title="Unencrypted bucket", status="OPEN"),
    ])
    db.add_all([
        ComplianceCheck(id="c-2", scan_id=scan_id, framework="PCI-DSS", control_id="1.2", title="No public buckets",
                        status="FAIL", resource_id="bucket-1", checked_at=BASE),
        ComplianceCheck(id="c-1", scan_id=scan_id, framework="CIS", control_id="2.1", title="Encryption at rest",
                        status="PASS", resource_id="bucket-2", checked_at=BASE),
    ])
    db.commit()


def test_report_carries_counts_findings_and_checks_in_a_stable_order(api):
    client, db = api
    seed_scan(db)
    response = client.get(f"{API}/scans/scan/report")
    assert response.status_code == 200, response.text
    assert response.headers["content-disposition"] == 'attachment; filename="secureflow-report-scan.json"'
    report = response.json()
    assert report["report_metadata"]["scan_id"] == "scan"
    assert report["report_metadata"]["status"] == "COMPLETED"
    assert report["report_metadata"]["generated_at"]
    assert report["posture_summary"] == {
        "total_vulnerabilities": 3, "passed_compliance_checks": 1, "failed_compliance_checks": 1,
    }
    # Critical first, then high, then low - never database row order.
    assert [v["id"] for v in report["vulnerabilities_list"]] == ["v-crit", "v-high", "v-low"]
    assert report["vulnerabilities_list"][0]["severity"] == "CRITICAL"
    assert report["vulnerabilities_list"][0]["cvss_score"] == 9.5
    # Checks order by framework then control.
    assert [(c["framework"], c["control_id"]) for c in report["compliance_checks_list"]] == [("CIS", "2.1"), ("PCI-DSS", "1.2")]
    assert report["compliance_checks_list"][0]["status"] == "PASS"


def test_report_for_an_empty_scan_still_downloads(api):
    client, db = api
    db.add(Scan(id="empty", cloud_account_id="primary", organization_id="org",
                status="RUNNING", started_at=BASE))
    db.commit()
    response = client.get(f"{API}/scans/empty/report")
    assert response.status_code == 200, response.text
    report = response.json()
    assert report["vulnerabilities_list"] == []
    assert report["compliance_checks_list"] == []


def test_report_never_leaks_another_tenants_scan(api):
    client, db = api
    seed_scan(db, scan_id="foreign-scan", org="other-org", account="foreign")
    response = client.get(f"{API}/scans/foreign-scan/report")
    assert response.status_code == 404
    assert "Foreign" not in response.text and "bucket" not in response.text
    assert client.get(f"{API}/scans/does-not-exist/report").status_code == 404

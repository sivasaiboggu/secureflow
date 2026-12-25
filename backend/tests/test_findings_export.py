"""The organization-wide findings CSV: rows, filters, guards and tenant scope."""
from datetime import datetime

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.deps import get_current_user
from app.config.database import Base, get_db
from app.database.models import CloudAccount, Organization, Scan, Vulnerability

BASE = datetime(2026, 12, 1)
API = "/api/v1"
HEADER = "id,severity,cvss_score,status,resource_type,resource_id,resource_name,title,assigned_to,cve_id"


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


def seed(db, scan_id, findings, org="org", account="primary"):
    db.add(Scan(id=scan_id, cloud_account_id=account, organization_id=org,
                status="COMPLETED", passed_checks=0, failed_checks=len(findings), started_at=BASE))
    db.add_all([
        Vulnerability(id=vid, scan_id=scan_id, resource_id=resource, resource_type="S3_BUCKET",
                      vulnerability_type="PUBLIC_ACCESS", severity=severity, cvss_score=score,
                      title=title, status=status)
        for vid, resource, severity, score, title, status in findings
    ])
    db.commit()


def seed_two_scans(db):
    seed(db, "scan-a", [
        ("v-low", "bucket-1", "LOW", 2.0, "IMDSv1 reachable", "OPEN"),
        ("v-crit", "bucket-2", "CRITICAL", 9.5, "Public bucket", "OPEN"),
    ])
    seed(db, "scan-b", [
        ("v-high", "bucket-3", "HIGH", 7.0, "Unencrypted bucket", "IN_PROGRESS"),
        ("v-done", "bucket-4", "HIGH", 7.5, "Old public bucket", "REMEDIATED"),
    ])


def rows(response):
    return [line.split(",") for line in response.text.splitlines()[1:]]


def test_export_holds_every_scan_and_names_the_file(api):
    client, db = api
    seed_two_scans(db)
    response = client.get(f"{API}/vulnerabilities/export.csv")
    assert response.status_code == 200, response.text
    assert response.headers["content-type"].startswith("text/csv")
    assert response.headers["content-disposition"] == 'attachment; filename="secureflow-findings.csv"'
    assert response.text.splitlines()[0] == HEADER
    # One file for the whole organization, in report order: critical, then high, then low.
    assert [row[0] for row in rows(response)] == ["v-crit", "v-done", "v-high", "v-low"]


def test_export_follows_the_same_filters_as_the_findings_list(api):
    client, db = api
    seed_two_scans(db)

    by_severity = client.get(f"{API}/vulnerabilities/export.csv", params={"severity": "high"})
    assert by_severity.status_code == 200
    assert [row[0] for row in rows(by_severity)] == ["v-done", "v-high"]

    by_status = client.get(f"{API}/vulnerabilities/export.csv", params={"status": "OPEN"})
    assert [row[0] for row in rows(by_status)] == ["v-crit", "v-low"]

    by_search = client.get(f"{API}/vulnerabilities/export.csv", params={"search": "unencrypted"})
    assert [row[0] for row in rows(by_search)] == ["v-high"]

    # Filters combine, and the exported ids match what the list endpoint returns.
    params = {"severity": "HIGH", "status": "IN_PROGRESS", "search": "bucket"}
    combined = client.get(f"{API}/vulnerabilities/export.csv", params=params)
    listed = client.get(f"{API}/vulnerabilities", params=params)
    assert [row[0] for row in rows(combined)] == [item["id"] for item in listed.json()] == ["v-high"]


def test_export_rejects_a_filter_value_it_would_silently_match_nothing_against(api):
    client, db = api
    seed_two_scans(db)
    bad_severity = client.get(f"{API}/vulnerabilities/export.csv", params={"severity": "URGENT"})
    assert bad_severity.status_code == 400
    # The path is not swallowed by the finding-detail route.
    assert "Invalid severity" in bad_severity.text
    assert client.get(f"{API}/vulnerabilities/export.csv", params={"status": "PENDING"}).status_code == 400


def test_export_guards_spreadsheet_formulas_like_the_scan_download(api):
    client, db = api
    seed(db, "scan-tricky", [
        ("v-formula", "bucket, primary", "HIGH", 7.0, '=HYPERLINK("http://example.test","click")', "OPEN"),
    ])
    line = client.get(f"{API}/vulnerabilities/export.csv").text.splitlines()[1]
    assert line.startswith("v-formula,")
    assert '"bucket, primary"' in line
    assert '"\'=HYPERLINK(""http://example.test"",""click"")"' in line


def test_export_never_carries_another_tenants_findings(api):
    client, db = api
    seed(db, "foreign-scan", [("v-foreign", "bucket-x", "CRITICAL", 9.8, "Foreign public bucket", "OPEN")],
         org="other-org", account="foreign")
    response = client.get(f"{API}/vulnerabilities/export.csv")
    assert response.status_code == 200
    assert response.text == HEADER + "\n"
    assert "bucket-x" not in response.text


def test_export_with_no_matching_findings_is_a_header_only_file(api):
    client, db = api
    seed_two_scans(db)
    response = client.get(f"{API}/vulnerabilities/export.csv", params={"severity": "MEDIUM"})
    assert response.status_code == 200
    assert response.text == HEADER + "\n"

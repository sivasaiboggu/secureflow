import csv
import io
from sqlalchemy.orm import Session
from typing import Dict, Any, Optional
from app.database.models import ComplianceCheck, Vulnerability
from app.database.repositories.scan_repo import scan_repo
from app.services.scan_service import scan_service
from app.utils.timestamps import utcnow_iso

SEVERITY_RANK = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3}

# The columns a reviewer gets when findings are exported for a spreadsheet.
# Kept to what the scan actually stores; the JSON report carries the rest.
FINDINGS_CSV_COLUMNS = [
    "id", "severity", "cvss_score", "status", "resource_type", "resource_id", "resource_name", "title",
    "assigned_to", "cve_id",
]


def ordered_findings(vulns) -> list:
    """Findings in report order: severity (critical first, unknown last), then id.

    Both the JSON report and the CSV export read through this so the two
    downloads of one scan can never disagree on order.
    """
    return sorted(vulns, key=lambda v: (SEVERITY_RANK.get(str(v.severity).upper(), len(SEVERITY_RANK)), v.id))


def csv_cell(value: Any) -> str:
    """One spreadsheet cell, with a guard against formula injection.

    A title or resource name that starts with = + - @ runs as a formula when
    the file opens in a spreadsheet, so it is prefixed with an apostrophe.
    """
    if value is None:
        return ""
    text = str(value)
    if text[:1] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


class ReportingService:
    """Formats scan results and compliance audit logs into downloadable JSON files"""

    def generate_json_compliance_report(self, db: Session, scan_id: str) -> Dict[str, Any]:
        scan = scan_repo.get_by_id(db, scan_id)
        if not scan:
            raise ValueError(f"Scan '{scan_id}' not found.")

        vulns = db.query(Vulnerability).filter(Vulnerability.scan_id == scan_id).all()
        checks = db.query(ComplianceCheck).filter(ComplianceCheck.scan_id == scan_id).all()

        # A downloaded report must read the same on every generation: order
        # findings by severity (critical first, unknown last) then id, and
        # checks by framework then control, never by database row order.
        vulns = ordered_findings(vulns)
        checks.sort(key=lambda c: (c.framework or "", c.control_id or "", c.id))

        report = {
            "report_metadata": {
                "scan_id": scan_id,
                "cloud_account_id": scan.cloud_account_id,
                "generated_at": utcnow_iso(),
                "status": scan.status
            },
            "posture_summary": {
                "total_vulnerabilities": len(vulns),
                "passed_compliance_checks": scan.passed_checks,
                "failed_compliance_checks": scan.failed_checks
            },
            # Each finding carries its triage state, because an export that
            # hides it reads as if nothing had been dealt with. Keys with no
            # stored value are left out rather than written as null.
            "vulnerabilities_list": [
                {
                    "id": v.id,
                    "title": v.title,
                    "severity": v.severity,
                    "resource_id": v.resource_id,
                    "cvss_score": v.cvss_score,
                    "status": v.status,
                    **({"assigned_to": v.assigned_to} if v.assigned_to else {}),
                    **({"cve_id": v.cve_id} if v.cve_id else {}),
                    **({"discovered_at": v.discovered_at.isoformat()} if v.discovered_at else {}),
                }
                for v in vulns
            ],
            "compliance_checks_list": [
                {
                    "framework": c.framework,
                    "control_id": c.control_id,
                    "title": c.title,
                    "status": c.status,
                    "resource_id": c.resource_id
                }
                for c in checks
            ]
        }
        return report

    def generate_findings_csv(self, db: Session, scan_id: str) -> str:
        """The scan's findings as CSV, for a reviewer's spreadsheet.

        Same rows and order as the JSON report's findings list. Only what the
        scan stored is exported: no risk score, no recommendation text, and
        no resource names the scan never captured. Triage ownership and the
        CVE (when the scanner recorded one) travel with each finding.
        """
        scan = scan_repo.get_by_id(db, scan_id)
        if not scan:
            raise ValueError(f"Scan '{scan_id}' not found.")

        vulns = db.query(Vulnerability).filter(Vulnerability.scan_id == scan_id).all()
        buffer = io.StringIO()
        # A fixed line terminator keeps the file identical across platforms;
        # the csv module does the quoting and escaping of commas and quotes.
        writer = csv.writer(buffer, lineterminator="\n")
        writer.writerow(FINDINGS_CSV_COLUMNS)
        for vuln in ordered_findings(vulns):
            writer.writerow([csv_cell(getattr(vuln, column, None)) for column in FINDINGS_CSV_COLUMNS])
        return buffer.getvalue()

    def generate_findings_export(self, db: Session, organization_id: str, severity: Optional[str] = None,
                                 status: Optional[str] = None, *, search: Optional[str] = None) -> str:
        """Every finding the filters select, across all of the organization's scans.

        Reviewers were downloading one file per scan and merging them by hand;
        this is the same rows, columns and guards as a single scan's export,
        narrowed by the same filters the findings table offers.
        """
        vulns = scan_service.list_all_vulnerabilities(db, organization_id, severity, status, search=search)
        buffer = io.StringIO()
        writer = csv.writer(buffer, lineterminator="\n")
        writer.writerow(FINDINGS_CSV_COLUMNS)
        for vuln in ordered_findings(vulns):
            writer.writerow([csv_cell(getattr(vuln, column, None)) for column in FINDINGS_CSV_COLUMNS])
        return buffer.getvalue()

reporting_service = ReportingService()

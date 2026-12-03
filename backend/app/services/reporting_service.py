from sqlalchemy.orm import Session
from typing import Dict, Any
from app.database.models import ComplianceCheck, Vulnerability
from app.database.repositories.scan_repo import scan_repo
from app.utils.timestamps import utcnow_iso

SEVERITY_RANK = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3}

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
        vulns.sort(key=lambda v: (SEVERITY_RANK.get(str(v.severity).upper(), len(SEVERITY_RANK)), v.id))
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
            "vulnerabilities_list": [
                {
                    "id": v.id,
                    "title": v.title,
                    "severity": v.severity,
                    "resource_id": v.resource_id,
                    "cvss_score": v.cvss_score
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

reporting_service = ReportingService()

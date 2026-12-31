"""The local visa preparation center dashboard."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"


class PrepareCenterTest(unittest.TestCase):
    def test_page_and_assets(self):
        for name in ("prepare.html", "prepare.css", "prepare.js"):
            self.assertTrue((VISA / name).is_file(), name)
        page = (VISA / "prepare.html").read_text(encoding="utf-8")
        script = (VISA / "prepare.js").read_text(encoding="utf-8")
        css = (VISA / "prepare.css").read_text(encoding="utf-8")
        for needle in (
            'href="prepare.css"', 'src="prepare.js"', 'id="prepare-destination"',
            'id="prepare-guide-link"', 'id="prepare-copy"', 'id="prepare-export-txt"',
            'id="prepare-export-md"', 'id="prepare-print"', 'id="prepare-status"',
            'id="prepare-next"', 'id="prepare-overview"', 'id="prepare-progress"',
            'id="prepare-steps"', 'id="prepare-backup-export"', 'id="prepare-backup-import"',
            'id="prepare-backup-file"', 'id="prepare-backup-status"', 'id="prepare-backup-preview"',
            'src="local-backup.js"', 'src="native-share.js"',
            'id="prepare-identity-intro"', 'id="prepare-identity-list"',
            'id="prepare-identity-progress"', 'id="print-summary"', 'id="lang"',
            "data-zh", "data-en",
        ):
            self.assertIn(needle, page)
        self.assertNotIn('<script src="http', page)
        for needle in (
            "twifa.prepare.v1", "twifa.profile.v1", "twifa.checklist.v1.",
            "twifa.timeline.v1.", "twifa.interview.v1", "twifa.letters.v1",
            "twifa.appstatus.v1", "twifa.identity.v1", "status.html", "overviewStatus",
            "identityStats", "renderIdentity", "IDENTITY_ITEMS",
            "usaciv.lang", "fetch(\"data/guides.json\")", "PROFILE_CORE",
            "INTERVIEW_SUPPORTED", "profileStats", "checklistStats",
            "timelineStats", "interviewStats", "lettersStats", "buildSteps",
            "progressSummary", "renderNext", "renderOverview", "renderSteps",
            "buildSummaryText", "exportSummary", "copyText", "destination",
            "localStorage", "window.print()", "TWIFABackup", "exportBackup",
            "renderBackupPreview", "applyPendingImport", "handleBackupFile", "backupPreview",
        ):
            self.assertIn(needle, script)
        for forbidden in ("innerHTML", "XMLHttpRequest", "POST"):
            self.assertNotIn(forbidden, script)
        for needle in ("@media print", ".prepare-layout", ".overview-card", ".step-card", ".next-step", ".ov-bar", ".step-badge", ".identity-item"):
            self.assertIn(needle, css)

    def test_entry_links_and_assembly(self):
        from pipeline import site

        visa_index = (VISA / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="prepare.html"', visa_index)
        yqbao_app = (ROOT / "yqbao" / "app.js").read_text(encoding="utf-8")
        self.assertIn("../visa/prepare.html", yqbao_app)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/prepare.html"', live)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            for name in ("prepare.html", "prepare.css", "prepare.js"):
                self.assertTrue((dest / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()

"""The local application status and appointment tracker."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"


class StatusTrackerTest(unittest.TestCase):
    def test_page_and_assets(self):
        for name in ("status.html", "status.css", "status.js"):
            self.assertTrue((VISA / name).is_file(), name)
        page = (VISA / "status.html").read_text(encoding="utf-8")
        script = (VISA / "status.js").read_text(encoding="utf-8")
        css = (VISA / "status.css").read_text(encoding="utf-8")
        for needle in (
            'href="status.css"', 'src="timeline-ics.js"', 'src="status.js"',
            'id="status-destination"', 'id="status-stage"', 'id="status-appointment_date"',
            'id="status-submission_date"', 'id="status-decision_date"',
            'id="status-request_due"', 'id="status-passport_status"', 'id="status-notes"',
            'id="status-copy"', 'id="status-export-txt"', 'id="status-export-md"',
            'id="status-export-ics"', 'id="status-export-all-ics"', 'id="status-print"', 'id="status-clear"',
            'id="status-message"', 'id="status-current"', 'id="status-overview"',
            'id="status-count"', 'id="print-summary"', 'id="lang"',
            "data-zh", "data-en",
        ):
            self.assertIn(needle, page)
        self.assertNotIn('<script src="http', page)
        for needle in (
            "twifa.appstatus.v1", "twifa.status.view.v1", "usaciv.lang",
            "fetch(\"data/guides.json\")", "STAGES", "FIELD_DEFS", "EMPTY_RECORD",
            "normalizeRecord", "renderCurrent", "renderOverview", "buildSummaryText",
            "exportSummary", "buildIcsEvents", "exportIcs", "exportAllIcs", "TWIFATimelineIcs",
            "copyText", "clearCurrent", "localStorage", "window.print()",
            "appointment_date", "submission_date", "decision_date", "request_due",
            "processing", "approved", "refused",
        ):
            self.assertIn(needle, script)
        for forbidden in ("innerHTML", "XMLHttpRequest", "POST"):
            self.assertNotIn(forbidden, script)
        for needle in ("@media print", ".status-layout", ".status-current", ".stage-badge", ".status-row", ".current-date-row"):
            self.assertIn(needle, css)

    def test_entry_links_and_assembly(self):
        from pipeline import site

        visa_index = (VISA / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="status.html"', visa_index)
        prepare_script = (VISA / "prepare.js").read_text(encoding="utf-8")
        self.assertIn("status.html", prepare_script)
        self.assertIn("twifa.appstatus.v1", prepare_script)
        yqbao_app = (ROOT / "yqbao" / "app.js").read_text(encoding="utf-8")
        self.assertIn("../visa/status.html", yqbao_app)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/status.html"', live)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            for name in ("status.html", "status.css", "status.js"):
                self.assertTrue((dest / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()

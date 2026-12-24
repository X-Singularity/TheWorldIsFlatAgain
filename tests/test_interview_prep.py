"""The local interview / submission Q&A preparation tool."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"


class InterviewPrepTest(unittest.TestCase):
    def test_page_and_assets(self):
        for name in ("interview.html", "interview.css", "interview.js"):
            self.assertTrue((VISA / name).is_file(), name)
        page = (VISA / "interview.html").read_text(encoding="utf-8")
        script = (VISA / "interview.js").read_text(encoding="utf-8")
        css = (VISA / "interview.css").read_text(encoding="utf-8")
        for needle in (
            'href="interview.css"', 'src="interview.js"', 'id="interview-destination"',
            'id="interview-purpose"', 'id="interview-progress"', 'id="questions"',
            'id="question-count"', 'id="interview-copy"', 'id="interview-export-txt"',
            'id="interview-export-md"', 'id="interview-print"', 'id="interview-clear"',
            'id="interview-status"', 'id="print-summary"', 'id="lang"',
            "data-zh", "data-en",
        ):
            self.assertIn(needle, page)
        self.assertNotIn('<script src="http', page)
        for needle in (
            "twifa.interview.v1", "usaciv.lang", "DESTINATIONS", "PURPOSES", "QUESTIONS",
            "filteredQuestions", "renderQuestions", "updateProgress", "buildSummaryText",
            "exportSummary", "copyText", "clearAnswers", "localStorage", "window.print()",
            "purpose", "funding", "ties", "history", "consistency", "technical_background",
            "refusal", "us_interview", "us_214b", "ca_ircc", "uk_credibility",
            "eu_main_destination", "au_genuine", "nz_inz", "jp_documents", "kr_purpose",
        ):
            self.assertIn(needle, script)
        for forbidden in ("innerHTML", "fetch(", "XMLHttpRequest", "POST"):
            self.assertNotIn(forbidden, script)
        for needle in ("@media print", ".interview-layout", ".q-card", ".q-focus", ".q-framework", ".q-answer", ".q-check"):
            self.assertIn(needle, css)

    def test_entry_links_and_assembly(self):
        from pipeline import site

        visa_index = (VISA / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="interview.html"', visa_index)
        form_page = (VISA / "form.html").read_text(encoding="utf-8")
        self.assertIn('href="interview.html"', form_page)
        yqbao_app = (ROOT / "yqbao" / "app.js").read_text(encoding="utf-8")
        self.assertIn("../visa/interview.html", yqbao_app)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/interview.html"', live)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            for name in ("interview.html", "interview.css", "interview.js"):
                self.assertTrue((dest / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()

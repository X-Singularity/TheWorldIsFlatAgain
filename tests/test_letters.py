"""The local itinerary / cover letter / employment letter template tool."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"


class LetterTemplatesTest(unittest.TestCase):
    def test_page_and_assets(self):
        for name in ("letters.html", "letters.css", "letters.js"):
            self.assertTrue((VISA / name).is_file(), name)
        page = (VISA / "letters.html").read_text(encoding="utf-8")
        script = (VISA / "letters.js").read_text(encoding="utf-8")
        css = (VISA / "letters.css").read_text(encoding="utf-8")
        for needle in (
            'href="letters.css"', 'src="letters.js"', 'id="letter-type"',
            'value="itinerary"', 'value="cover"', 'value="employment"',
            'id="letters-fields"', 'id="letter-preview"', 'id="letters-status"',
            'id="letters-sync-profile"', 'id="letters-copy"', 'id="letters-export-txt"',
            'id="letters-export-md"', 'id="letters-print"', 'id="letters-clear"',
            'id="lang"', "data-zh", "data-en",
        ):
            self.assertIn(needle, page)
        self.assertNotIn('<script src="http', page)
        for needle in (
            "twifa.letters.v1", "twifa.profile.v1", "usaciv.lang", "DESTINATIONS",
            "PURPOSES", "PAYERS", "FIELDS", "GROUPS", "profilePrefill", "renderPreview",
            "renderFields", "itineraryData", "coverData", "employmentData",
            "buildText", "generateDays", "syncProfile", "clearAll", "copyText",
            "downloadFile", "localStorage", "window.print()", "TRAVEL ITINERARY",
            "Visa Application Cover Letter", "TO WHOM IT MAY CONCERN",
        ):
            self.assertIn(needle, script)
        for forbidden in ("innerHTML", "fetch(", "XMLHttpRequest", "POST"):
            self.assertNotIn(forbidden, script)
        for needle in ("@media print", ".letters-layout", ".letter-paper", ".field-grid", ".letter-btn", ".letter-meta"):
            self.assertIn(needle, css)

    def test_entry_links_and_assembly(self):
        from pipeline import site

        visa_index = (VISA / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="letters.html"', visa_index)
        form_page = (VISA / "form.html").read_text(encoding="utf-8")
        self.assertIn('href="letters.html"', form_page)
        yqbao_app = (ROOT / "yqbao" / "app.js").read_text(encoding="utf-8")
        self.assertIn("../visa/letters.html", yqbao_app)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/letters.html"', live)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            for name in ("letters.html", "letters.css", "letters.js"):
                self.assertTrue((dest / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()

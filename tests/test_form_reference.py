"""The local profile card and per-destination form reference tool."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"


class FormReferenceTest(unittest.TestCase):
    def test_page_and_assets(self):
        for name in ("form.html", "form.css", "form.js"):
            self.assertTrue((VISA / name).is_file(), name)
        page = (VISA / "form.html").read_text(encoding="utf-8")
        script = (VISA / "form.js").read_text(encoding="utf-8")
        css = (VISA / "form.css").read_text(encoding="utf-8")
        for needle in (
            'href="form.css"', 'src="form.js"', 'id="profile-form"',
            'id="profile-fields"', 'id="profile-checks"', 'id="reference"',
            'id="profile-copy"', 'id="profile-export-txt"', 'id="profile-export-md"',
            'id="profile-print"', 'id="profile-export-json"', 'id="profile-import"',
            'id="profile-clear"', 'id="profile-file"', 'id="profile-status"',
            'id="mrz-input"', 'id="mrz-parse"', 'id="mrz-apply"', 'id="mrz-clear"',
            'id="mrz-status"', 'id="mrz-preview"', 'id="family-list"',
            'id="family-add"', 'id="family-clear"', 'data-placeholder-zh',
            'id="print-summary"', 'id="lang"', "data-zh", "data-en", "localStorage",
        ):
            self.assertIn(needle, page)
        self.assertNotIn('<script src="http', page)
        for needle in (
            "twifa.profile.v1", "twifa.family.v1", "FAMILY_FIELDS", "readFamily",
            "renderFamily", "normalizeFamilyMember", "usaciv.lang", "DESTINATIONS", "FIELDS", "GROUPS",
            "checkProfile", "renderReference", "renderChecks", "buildReferenceText",
            "copyText", "downloadFile", "exportProfileJson", "importProfileText",
            "FileReader", "localStorage", "window.print()", "twifa-local-profile",
            "passportSixMonths", "departureBeforeArrival", "payerNameMissing",
            "parseMrz", "mrzCheckDigit", "mrzCharValue", "mrzIsoDate",
            "mrzNames", "COUNTRY_NAMES", "mrzCompositeDigit", "parseMrzAction",
            "applyMrz", "clearMrz", "data-placeholder-zh",
            "us", "ca", "uk", "eu", "au", "nz", "jp", "kr",
        ):
            self.assertIn(needle, script)
        for forbidden in ("innerHTML", "fetch(", "XMLHttpRequest", "POST"):
            self.assertNotIn(forbidden, script)
        for needle in ("@media print", ".field-grid", ".field-wide", ".mrz-box", ".mrz-input", ".ref-table", ".ref-copy", ".check-list", ".family-box", ".family-card", ".family-grid"):
            self.assertIn(needle, css)

    def test_entry_links_and_assembly(self):
        from pipeline import site

        visa_index = (VISA / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="form.html"', visa_index)
        yqbao_app = (ROOT / "yqbao" / "app.js").read_text(encoding="utf-8")
        self.assertIn("../visa/form.html", yqbao_app)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/form.html"', live)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            for name in ("form.html", "form.css", "form.js"):
                self.assertTrue((dest / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()

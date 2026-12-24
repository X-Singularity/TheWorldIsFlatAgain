"""The local document scanner and multi-page PDF/JPEG export tool."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"


class ScanToolTest(unittest.TestCase):
    def test_page_and_assets(self):
        for name in ("scan.html", "scan.css", "scan.js"):
            self.assertTrue((VISA / name).is_file(), name)
        page = (VISA / "scan.html").read_text(encoding="utf-8")
        script = (VISA / "scan.js").read_text(encoding="utf-8")
        css = (VISA / "scan.css").read_text(encoding="utf-8")
        for needle in (
            'href="scan.css"', 'src="scan.js"', 'id="scan-files"', 'id="scan-camera"',
            'id="scan-prefix"', 'id="scan-quality"', 'id="scan-page"', 'id="scan-pdf"',
            'id="scan-images"', 'id="scan-clear"', 'id="scan-status"', 'id="scan-count"',
            'id="scan-items"', 'id="lang"', 'accept="image/*"', 'capture="environment"',
            "data-zh", "data-en",
        ):
            self.assertIn(needle, page)
        self.assertNotIn('<script src="http', page)
        for needle in (
            "usaciv.lang", "PRESETS", "TRIMS", "PAGE_SIZES", "renderItemCanvas",
            "buildPdf", "base64ToBytes", "exportPdf", "exportImages", "clearAll",
            "URL.createObjectURL", "URL.revokeObjectURL", "toDataURL", "toBlob",
            "atob", "DCTDecode", "%PDF-1.4", "xref", "rotation", "trim",
            "canvas", "window.confirm", "window.addEventListener(\"pagehide\"",
        ):
            self.assertIn(needle, script)
        for forbidden in ("innerHTML", "fetch(", "XMLHttpRequest", "POST"):
            self.assertNotIn(forbidden, script)
        for needle in ("@media print", ".scan-layout", ".scan-item", ".scan-preview", ".scan-btn", ".scan-mini"):
            self.assertIn(needle, css)

    def test_entry_links_and_assembly(self):
        from pipeline import site

        visa_index = (VISA / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="scan.html"', visa_index)
        yqbao_app = (ROOT / "yqbao" / "app.js").read_text(encoding="utf-8")
        self.assertIn("../visa/scan.html", yqbao_app)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/scan.html"', live)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            for name in ("scan.html", "scan.css", "scan.js"):
                self.assertTrue((dest / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()

"""Static assets for the offline cache and the loading state."""

from __future__ import annotations

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class AssetsTest(unittest.TestCase):
    def test_service_workers_exist(self):
        for path in (ROOT / "engine" / "sw.js", ROOT / "web" / "sw.js"):
            self.assertTrue(path.exists(), path)
            text = path.read_text(encoding="utf-8")
            self.assertIn("twifa-", text)
            self.assertIn("caches.open", text)

    def test_regional_pages_register_the_worker(self):
        text = (ROOT / "engine" / "js" / "region-names.js").read_text(encoding="utf-8")
        self.assertIn("serviceWorker", text)
        self.assertIn("unhandledrejection", text)
        self.assertIn("Still loading", text)

    def test_us_page_registers_the_worker(self):
        text = (ROOT / "web" / "index.html").read_text(encoding="utf-8")
        self.assertIn("serviceWorker", text)

    def test_loading_spinner_css(self):
        for name in ("engine", "web"):
            text = (ROOT / name / "css" / "style.css").read_text(encoding="utf-8")
            self.assertIn("twifa-spin", text)

    def test_mobile_language_toggle_and_dock(self):
        text = (ROOT / "engine" / "css" / "style.css").read_text(encoding="utf-8")
        self.assertIn(".btn-lang { order: -1", text)
        self.assertIn("overflow-x: auto", text)

    def test_mobile_language_toggle_sits_next_to_search(self):
        text = (ROOT / "engine" / "js" / "i18n.js").read_text(encoding="utf-8")
        self.assertIn('document.querySelector(".btn-lang")', text)
        self.assertIn('matchMedia("(max-width: 700px)")', text)
        self.assertIn('document.querySelector("#topbar .search")', text)
        self.assertIn("search.after(button)", text)


if __name__ == "__main__":
    unittest.main()

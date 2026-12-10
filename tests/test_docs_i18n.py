"""Every advertised documentation translation exists and the switchers link them."""

from __future__ import annotations

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
I18N = ROOT / "docs" / "i18n"
LANGS = ["zh-Hans", "zh-Hant", "ja", "ko", "fr", "de", "es", "pt", "ar", "hi"]


class DocsTranslationsTest(unittest.TestCase):
    def test_readme_translations_exist(self):
        for lang in LANGS:
            path = I18N / f"README.{lang}.md"
            self.assertTrue(path.exists(), path)
            self.assertGreater(path.stat().st_size, 1000, path)

    def test_contributing_translations_exist(self):
        for lang in LANGS:
            path = I18N / f"CONTRIBUTING.{lang}.md"
            self.assertTrue(path.exists(), path)
            self.assertGreater(path.stat().st_size, 500, path)

    def test_readme_switcher_links_all_languages(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        for lang in LANGS:
            self.assertIn(f"docs/i18n/README.{lang}.md", readme)

    def test_contributing_switcher_links_all_languages(self):
        contributing = (ROOT / "CONTRIBUTING.md").read_text(encoding="utf-8")
        for lang in LANGS:
            self.assertIn(f"docs/i18n/CONTRIBUTING.{lang}.md", contributing)

    def test_index_lists_all_languages(self):
        index = (I18N / "README.md").read_text(encoding="utf-8")
        for lang in LANGS:
            self.assertIn(f"README.{lang}.md", index)
            self.assertIn(f"CONTRIBUTING.{lang}.md", index)


if __name__ == "__main__":
    unittest.main()

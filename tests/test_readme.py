"""README conventions."""

from __future__ import annotations

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ReadmeTest(unittest.TestCase):
    def test_star_history_chart(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("## ⭐ Star History", readme)
        self.assertIn("star-history.com/?repos=X-Singularity%2FTheWorldIsFlatAgain", readme)
        self.assertIn("api.star-history.com/chart?repos=X-Singularity/TheWorldIsFlatAgain", readme)

    def test_license_index_exists(self):
        path = ROOT / "LICENSES" / "README.md"
        text = path.read_text(encoding="utf-8")
        self.assertIn("usaciv-MIT.txt", text)
        self.assertIn("MIT", text)
        self.assertIn("Data is not covered", text)

    def test_screenshots_exist(self):
        names = ["hero.jpg", "screens/uk.jpg", "screens/eu.jpg", "screens/afr.jpg", "screens/china.jpg"]
        for name in names:
            path = ROOT / "docs" / "images" / name
            self.assertTrue(path.exists(), path)
            self.assertGreater(path.stat().st_size, 50_000, path)


if __name__ == "__main__":
    unittest.main()

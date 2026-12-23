"""README conventions."""

from __future__ import annotations

import tempfile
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
        names = ["hero.jpg", "screens/uk.jpg", "screens/eu.jpg", "screens/visa.jpg", "screens/plan.jpg",
                 "screens/world.jpg", "screens/afr.jpg", "screens/china.jpg", "screens/au.jpg",
                 "screens/ca.jpg", "screens/jp.jpg", "screens/nz.jpg", "screens/universities.jpg",
                 "screens/schengen.jpg"]
        for name in names:
            path = ROOT / "docs" / "images" / name
            self.assertTrue(path.exists(), path)
            self.assertGreater(path.stat().st_size, 50_000, path)

    def test_slogan_is_on_the_readmes_and_landing_page(self):
        slogan = "Linking The People All of The World Together Again!"
        readmes = [ROOT / "README.md", *sorted((ROOT / "docs" / "i18n").glob("README.*.md"))]
        for path in readmes:
            self.assertIn(slogan, path.read_text(encoding="utf-8"), path.relative_to(ROOT))
        self.assertIn(slogan, (ROOT / "world" / "index.html").read_text(encoding="utf-8"))

        from pipeline.site import write_landing

        with tempfile.TemporaryDirectory() as d:
            out = Path(d)
            write_landing(out, [])
            self.assertIn(slogan, (out / "index.html").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()

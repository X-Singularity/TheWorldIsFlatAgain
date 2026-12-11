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


if __name__ == "__main__":
    unittest.main()

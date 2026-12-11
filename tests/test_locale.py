"""The Chinese region-name mapping stays aligned with the committed data."""

from __future__ import annotations

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGIONS = ROOT / "regions"


class LocaleTest(unittest.TestCase):
    def test_name_lists_match_each_regions_states(self):
        mapping = json.loads((REGIONS / "_locale" / "zh.json").read_text(encoding="utf-8"))
        for rid, names in mapping.items():
            data = REGIONS / rid / "web" / "data" / "states.json"
            if not data.exists():
                continue  # cas is in the mapping but not imported yet
            states = json.loads(data.read_text(encoding="utf-8"))
            self.assertEqual(len(names), len(states), f"{rid}: zh names vs states")

    def test_city_name_mapping_is_populated(self):
        mapping = json.loads((REGIONS / "_locale" / "cities_zh.json").read_text(encoding="utf-8"))
        self.assertGreater(len(mapping), 1000)


if __name__ == "__main__":
    unittest.main()

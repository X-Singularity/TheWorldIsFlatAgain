"""The Chinese region-name mapping stays aligned with the committed data."""

from __future__ import annotations

import json
import re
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

    def test_extended_regions_keep_state_names_aligned(self):
        checks = {
            "au": ("AUS", "New South Wales", "新南威尔士州"),
            "ca": ("CAN", "Ontario", "安大略省"),
            "lac": ("BOL", "La Paz", "拉巴斯省"),
            "me": ("IRN", "Tehran", "德黑兰省"),
        }
        cjk = re.compile(r"[一-鿿]")
        for rid, (country, name_en, name_zh) in checks.items():
            states = json.loads((REGIONS / rid / "web" / "data" / "states.json").read_text())
            matches = [
                s for s in states
                if s.get("country") == country and s.get("name_en") == name_en
            ]
            self.assertTrue(matches, f"{rid}: missing {country}/{name_en}")
            self.assertEqual(matches[0].get("name_zh"), name_zh, rid)
            for state in states:
                self.assertTrue(cjk.search(state.get("name_zh") or ""), (rid, state.get("name_en")))

    def test_city_name_mapping_is_populated(self):
        mapping = json.loads((REGIONS / "_locale" / "cities_zh.json").read_text(encoding="utf-8"))
        self.assertGreater(len(mapping), 1000)

    def test_committed_data_is_bilingual(self):
        for rid in ["uk", "eu", "eur", "ca", "au", "nz", "pac", "jp", "kr", "me", "sea", "lac", "rus", "sas", "afr", "cas", "mng"]:
            data = REGIONS / rid / "web" / "data"
            states = json.loads((data / "states.json").read_text(encoding="utf-8"))
            self.assertIn("name_zh", states[0], rid)
            self.assertIn("name_en", states[0], rid)

            cities = json.loads((data / "cities.json").read_text(encoding="utf-8"))
            for key in ("name_zh", "name_en", "full_zh", "full_en"):
                self.assertIn(key, cities[0], rid)

            lenses = json.loads((data / "lenses.json").read_text(encoding="utf-8"))
            self.assertTrue(lenses.get("lenses"), rid)
            for lens in lenses["lenses"]:
                self.assertIn("name_en", lens, rid)

    def test_nation_and_sources_have_english_text(self):
        cjk = re.compile(r"[一-鿿]")
        for rid in ["uk", "eu", "eur", "ca", "au", "nz", "pac", "jp", "kr", "me", "sea", "lac", "rus", "sas", "afr", "cas", "mng"]:
            data = REGIONS / rid / "web" / "data"
            nation = json.loads((data / "nation.json").read_text(encoding="utf-8"))
            for key in ("vintage_en", "gdp_vintage_en"):
                self.assertIn(key, nation, rid)
                self.assertFalse(cjk.search(nation[key]), (rid, key, nation[key]))
            for item in nation.get("yields", []):
                self.assertIn("description_en", item, rid)
                self.assertFalse(cjk.search(item["description_en"]), (rid, item["description_en"]))

            sources = json.loads((data / "sources.json").read_text(encoding="utf-8"))
            for source in sources:
                self.assertIn("description_en", source, rid)
                self.assertIn("used_for_en", source, rid)
                for text in [source["description_en"], *source["used_for_en"]]:
                    self.assertFalse(cjk.search(text), (rid, text))


if __name__ == "__main__":
    unittest.main()

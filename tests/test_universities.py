"""QS top-100 university lists on the regional maps."""

from __future__ import annotations

import json
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CANONICAL = ROOT / "universities" / "data" / "qs-2027-top100.json"


def canonical() -> dict:
    return json.loads(CANONICAL.read_text(encoding="utf-8"))


def region_dir(rid: str) -> Path:
    return ROOT / "web" / "data" if rid == "us" else ROOT / "regions" / rid / "web" / "data"


class UniversitiesDataTest(unittest.TestCase):
    def test_canonical_snapshot_is_the_global_top_100(self):
        data = canonical()
        self.assertEqual(data["ranking"], "QS World University Rankings 2027")
        self.assertEqual(data["scope"], "Global top 100")
        self.assertEqual(len(data["universities"]), 100)
        ranks = [u["rank"] for u in data["universities"]]
        self.assertEqual(min(ranks), 1)
        self.assertLessEqual(max(ranks), 100)
        for u in data["universities"]:
            for key in ("rank", "rank_display", "name", "city", "country", "country_zh", "url"):
                self.assertTrue(u.get(key) not in (None, ""), (u.get("name"), key))
            self.assertTrue(u["url"].startswith("https://www.topuniversities.com/"), u["name"])
        self.assertEqual(data["universities"][0]["name"], "Massachusetts Institute of Technology (MIT)")

    def test_every_public_region_has_a_matching_subset(self):
        data = canonical()
        expected: dict[str, list[dict]] = {}
        for u in data["universities"]:
            rid = u.get("region_id")
            if rid is not None:
                expected.setdefault(rid, []).append(u)
        first = next(p for p in data["universities"] if p["region_id"] == "us")
        self.assertIn("us", expected)
        self.assertEqual(first["rank"], 1)

        metas = {
            json.loads(p.read_text(encoding="utf-8"))["id"]: json.loads(p.read_text(encoding="utf-8"))
            for p in (ROOT / "regions").glob("*/region.json")
        }
        seen = 0
        for rid, meta in metas.items():
            if not meta.get("public", False):
                continue
            path = region_dir(rid) / "universities.json"
            self.assertTrue(path.is_file(), f"{rid}: missing universities.json")
            doc = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(doc["region_id"], rid)
            self.assertEqual(doc["source"]["ranking"], data["ranking"])
            self.assertEqual(doc["source"]["publisher"], data["publisher"])
            self.assertTrue(doc["source"]["homepage"].startswith("https://"))
            self.assertTrue(doc["source"]["note_zh"] and doc["source"]["note_en"])
            got = sorted((u["name"], u["rank"]) for u in doc["universities"])
            want = sorted((u["name"], u["rank"]) for u in expected.get(rid, []))
            self.assertEqual(got, want, rid)
            seen += len(got)
        self.assertEqual(seen, sum(len(v) for v in expected.values()))
        self.assertEqual(seen, 92)

        visa_copy = ROOT / "visa" / "data" / "universities.json"
        self.assertTrue(visa_copy.is_file())
        self.assertEqual(json.loads(visa_copy.read_text(encoding="utf-8")), data)

    def test_unmapped_places_are_kept_in_the_snapshot(self):
        data = canonical()
        unmapped = [u for u in data["universities"] if u.get("region_id") is None]
        countries = Counter(u["country"] for u in unmapped)
        self.assertEqual(set(countries), {"Hong Kong SAR China", "Singapore", "Taiwan"})
        self.assertIn("National University of Singapore (NUS)", {u["name"] for u in unmapped})

    def test_site_checker_requires_university_data(self):
        checker = (ROOT / "tools" / "check_site.py").read_text(encoding="utf-8")
        self.assertIn("universities.json", checker)
        pkg = (ROOT / "pipeline" / "package.py").read_text(encoding="utf-8")
        self.assertIn('"universities"', pkg)

    def test_topbar_compacts_nav_buttons_so_universities_stays_visible(self):
        for name in ("engine/css/style.css", "web/css/style.css"):
            css = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn("max-width: 1680px", css, name)
            self.assertIn("#btn-world .lbl, #btn-home .lbl, #btn-visa .lbl", css, name)


class UniversitiesUiTest(unittest.TestCase):
    def test_both_engines_have_the_universities_page_and_button(self):
        for base in (ROOT / "engine", ROOT / "web"):
            pedia = (base / "js" / "ui" / "pedia.js").read_text(encoding="utf-8")
            main = (base / "js" / "main.js").read_text(encoding="utf-8")
            self.assertIn("Universities: () =>", pedia)
            self.assertIn("Top universities", pedia)
            self.assertIn("QS World University Rankings", pedia)
            self.assertIn('loadJSON("universities", true)', main)
            self.assertIn('id = "btn-universities"', main)
            self.assertIn('pedia.open("Universities")', main)
        for main in (ROOT / "regions").glob("*/web/overrides/js/main.js"):
            text = main.read_text(encoding="utf-8")
            self.assertIn('loadJSON("universities", true)', text, main)
            self.assertIn('id = "btn-universities"', text, main)
        i18n_files = [ROOT / "engine" / "js" / "i18n.js", *(ROOT / "regions").glob("*/web/overrides/js/i18n.js")]
        for i18n in i18n_files:
            text = i18n.read_text(encoding="utf-8")
            self.assertIn('"Universities": "大学"', text, i18n)
            self.assertIn('"QS top-100 universities in this region"', text, i18n)


if __name__ == "__main__":
    unittest.main()

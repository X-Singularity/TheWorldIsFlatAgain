import json
import tempfile
import unittest
from collections import Counter
from pathlib import Path

from pipeline import package, site

ROOT = Path(__file__).resolve().parent.parent
WORLD = ROOT / "world"
DATA = json.loads((WORLD / "data" / "world.json").read_text(encoding="utf-8"))
REGIONS = json.loads((WORLD / "region-map.json").read_text(encoding="utf-8"))


class WorldDataTests(unittest.TestCase):
    def test_every_region_is_present_and_counted(self):
        self.assertEqual(len(DATA["regions"]), 20)
        self.assertEqual(
            {r["id"] for r in DATA["regions"]},
            {m["id"] for m in site.all_meta().values()},
        )
        actual = Counter(c["region"] for c in DATA["countries"])
        for region in DATA["regions"]:
            self.assertGreater(region["countries"], 0, region["id"])
            self.assertEqual(region["countries"], actual[region["id"]], region["id"])
            self.assertGreater(region["population"], 0, region["id"])
            if region.get("paused"):
                self.assertIsNone(region["href"])
            else:
                self.assertEqual(region["href"], f"../{region['id']}/")

    def test_world_shows_guide_updates(self):
        script = (WORLD / "world.js").read_text(encoding="utf-8")
        css = (WORLD / "world.css").read_text(encoding="utf-8")
        for needle in (
            '../visa/data/guides.json',
            'fetch("data/world.json")',
            "parseGuideUpdates",
            "guideUpdated",
            "lg-updated",
            "sel-updated",
            "Guide updated",
        ):
            self.assertIn(needle, script)
        for needle in (".lg-main", ".lg-updated", ".sel-updated"):
            self.assertIn(needle, css)

    def test_world_has_visa_quick_search(self):
        page = (WORLD / "index.html").read_text(encoding="utf-8")
        self.assertIn('class="bar-search"', page)
        self.assertIn('action="../visa/" method="get"', page)
        self.assertIn('name="q"', page)
        self.assertIn(".bar-search", (WORLD / "world.css").read_text(encoding="utf-8"))
        self.assertIn("data-zh-placeholder", (WORLD / "world.js").read_text(encoding="utf-8"))

    def test_projection_is_winkel_tripel(self):
        self.assertEqual(DATA["projection"], "Winkel Tripel")
        self.assertEqual(DATA["viewBox"], "0 0 1000 520")

    def test_countries_are_unique_and_drawable(self):
        self.assertGreaterEqual(len(DATA["countries"]), 170)
        iso = [c["iso"] for c in DATA["countries"]]
        self.assertEqual(len(iso), len(set(iso)))
        for country in DATA["countries"]:
            self.assertTrue(country["name"])
            self.assertTrue(country["name_zh"])
            self.assertTrue(country["path"].startswith("M"), country["iso"])
            self.assertTrue(country["path"].endswith("Z"), country["iso"])
            self.assertIn(country["region"], {r["id"] for r in DATA["regions"]} | {"other"})
        self.assertNotIn("ATA", iso)
        self.assertNotIn("ATF", iso)

    def test_spot_check_region_membership(self):
        by_iso = {c["iso"]: c["region"] for c in DATA["countries"]}
        self.assertEqual(by_iso["USA"], "us")
        self.assertEqual(by_iso["GBR"], "uk")
        self.assertEqual(by_iso["CAN"], "ca")
        self.assertEqual(by_iso["AUS"], "au")
        self.assertEqual(by_iso["NZL"], "nz")
        self.assertEqual(by_iso["PNG"], "pac")
        self.assertEqual(by_iso["JPN"], "jp")
        self.assertEqual(by_iso["KOR"], "kr")
        self.assertEqual(by_iso["CHN"], "china")
        self.assertEqual(by_iso["TWN"], "hkmotw")
        self.assertEqual(by_iso["RUS"], "rus")
        self.assertEqual(by_iso["BLR"], "rus")
        self.assertEqual(by_iso["UKR"], "rus")
        self.assertEqual(by_iso["DEU"], "eu")
        self.assertEqual(by_iso["CHE"], "eu")
        self.assertEqual(by_iso["IRL"], "eur")
        self.assertEqual(by_iso["SRB"], "eur")
        self.assertEqual(by_iso["EGY"], "me")
        self.assertEqual(by_iso["MEX"], "lac")
        self.assertEqual(by_iso["MNG"], "mng")
        self.assertEqual(by_iso["PRK"], "other")
        self.assertEqual(by_iso["GRL"], "other")
        self.assertEqual(by_iso["ARM"], "me")
        self.assertEqual(by_iso["GEO"], "me")
        self.assertEqual(by_iso["CYN"], "me")
        self.assertEqual(by_iso["FLK"], "lac")
        self.assertEqual(DATA["other"], 2)

    def test_region_map_has_no_duplicate_country(self):
        seen: dict[str, str] = {}
        for rid, codes in REGIONS["regions"].items():
            for code in codes:
                self.assertNotIn(code, seen, f"{code}: {seen.get(code)} and {rid}")
                seen[code] = rid
        self.assertTrue(seen)
        self.assertFalse(set(REGIONS["exclude"]) & set(seen))

    def test_data_stays_small(self):
        self.assertLess((WORLD / "data" / "world.json").stat().st_size, 500_000)


class WorldPageTests(unittest.TestCase):
    def test_page_assets_are_self_contained(self):
        page = (WORLD / "index.html").read_text(encoding="utf-8")
        script = (WORLD / "world.js").read_text(encoding="utf-8")
        self.assertIn('id="world"', page)
        self.assertIn('href="world.css"', page)
        self.assertIn('src="world.js"', page)
        self.assertIn('fetch("data/world.json")', script)
        self.assertIn('setAttribute("class", "country")', script)
        self.assertNotIn("innerHTML", script)
        self.assertNotIn("<script src=\"http", page)
        for needle in (
            'id="country-search"',
            'id="search-results"',
            'id="selection"',
            'id="zoom-in"',
            'id="zoom-out"',
            'id="zoom-reset"',
        ):
            self.assertIn(needle, page)
        for needle in (
            "getBBox",
            "pointerdown",
            "wheel",
            "search-result",
            "aria-expanded",
        ):
            self.assertIn(needle, script)
        css = (WORLD / "world.css").read_text(encoding="utf-8")
        for needle in (".search-results", ".map-controls", ".country.dim"):
            self.assertIn(needle, css)

    def test_landing_links_to_the_world(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            site.write_landing(out, list(site.all_meta().values()))
            landing = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn('href="./world/"', landing)
            self.assertIn("World overview", landing)
            self.assertIn('id="lang"', landing)
            self.assertIn("usaciv.lang", landing)
            for href in ('href="./world/"', 'href="./visa/"', 'href="./visa/plan.html"'):
                self.assertIn(href, landing)

    def test_assembler_copies_the_world(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_world(out)
            self.assertTrue((dest / "index.html").is_file())
            self.assertTrue((dest / "world.css").is_file())
            self.assertTrue((dest / "world.js").is_file())
            self.assertTrue((dest / "data" / "world.json").is_file())

    def test_world_is_in_the_source_and_live_checks(self):
        self.assertIn("world", package.SOURCE_ITEMS)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/world/"', live)
        self.assertIn('"/world/data/world.json"', live)


if __name__ == "__main__":
    unittest.main()

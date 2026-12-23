"""The regional manifests and the site assembler's contracts."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGIONS = ROOT / "regions"


def manifests() -> dict[str, dict]:
    return {p.parent.name: json.loads(p.read_text(encoding="utf-8")) for p in REGIONS.glob("*/region.json")}


class RegionManifestTest(unittest.TestCase):
    def test_every_region_has_a_manifest(self):
        ids = {m["id"] for m in manifests().values()}
        self.assertIn("us", ids)
        self.assertEqual(len(ids), 20)

    def test_visa_regions_are_split_and_hkmotw_is_paused(self):
        m = manifests()
        for rid in ("ca", "au", "nz", "pac", "jp", "kr", "eu", "eur"):
            self.assertTrue(m[rid]["public"], rid)
            states = json.loads((REGIONS / rid / "web" / "data" / "states.json").read_text(encoding="utf-8"))
            self.assertTrue(all(s.get("country") for s in states), rid)
            self.assertTrue(all(s.get("country") != "TWN" for s in states) if rid == "china" else True)
        self.assertFalse(m["hkmotw"]["public"])
        self.assertTrue(m["hkmotw"]["paused"])
        china = json.loads((REGIONS / "china" / "web" / "data" / "states.json").read_text(encoding="utf-8"))
        self.assertFalse({"TW", "HK", "MO"} & {s["fips"] for s in china})
        self.assertEqual(len(china), 31)
        ca = json.loads((REGIONS / "ca" / "web" / "data" / "states.json").read_text(encoding="utf-8"))
        self.assertEqual(len(ca), 13)

    def test_manifest_matches_directory_and_scripts_exist(self):
        for rid, m in manifests().items():
            self.assertEqual(m["id"], rid)
            for key in ("title", "native", "title_zh", "description", "site_title", "default_lang", "public", "scripts"):
                self.assertIn(key, m)
            self.assertIsInstance(m["public"], bool)
            self.assertIn(m["default_lang"], {"en", "zh"}, rid)
            for name in m["scripts"].values():
                self.assertTrue((REGIONS / rid / name).exists(), f"{rid}: missing {name}")

    def test_china_is_deployed_as_a_prototype(self):
        self.assertTrue(manifests()["china"]["public"])
        self.assertTrue(any((REGIONS / "china" / "web" / "data").glob("*.json")), "china: no committed data")

    def test_default_language_is_chinese_until_the_overlay_is_complete(self):
        # The engine's static strings are Chinese; the i18n overlay translates them to
        # English, so defaulting to "en" leaves a mixed UI. Keep "zh" until it is complete.
        m = manifests()
        self.assertEqual(m["china"]["default_lang"], "zh")
        self.assertEqual(m["uk"]["default_lang"], "zh")
        self.assertEqual(m["lac"]["default_lang"], "zh")

    def test_public_regions_have_data_and_overrides(self):
        for rid, m in manifests().items():
            if not m["public"] or rid == "us":
                continue
            self.assertTrue(any((REGIONS / rid / "web" / "data").glob("*.json")), f"{rid}: no data")
            if rid != "china":  # China uses the shared engine's index; it has no overrides
                self.assertTrue((REGIONS / rid / "web" / "overrides" / "index.html").exists(), f"{rid}: no index override")

    def test_public_regions_are_mostly_land(self):
        """A wrong land-cover grid origin turns every owned hex into water (see the UK fix)."""
        for rid, m in manifests().items():
            if not m["public"] or rid == "us":
                continue
            data = REGIONS / rid / "web" / "data" / "world.json"
            self.assertTrue(data.exists(), f"{rid}: world.json missing")
            world = json.loads(data.read_text(encoding="utf-8"))
            water = world["water"]
            owned = [water[i] for i, owner in enumerate(world["owner"]) if owner >= 0]
            if not owned:
                continue
            land = sum(1 for w in owned if w == 0) / len(owned)
            self.assertGreater(land, 0.5, f"{rid}: only {land:.0%} of owned hexes are land")


class SiteAssemblyTest(unittest.TestCase):
    def test_engine_exists_and_has_no_data(self):
        engine = ROOT / "engine"
        self.assertTrue((engine / "index.html").exists())
        self.assertFalse((engine / "data").exists())

    def test_landing_lists_public_regions(self):
        from pipeline.site import write_landing

        with tempfile.TemporaryDirectory() as d:
            out = Path(d)
            write_landing(out, list(manifests().values()))
            doc = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn('href="./us/"', doc)
            self.assertIn('href="./uk/"', doc)
            self.assertIn('href="./china/"', doc)
            self.assertIn('class="topsearch"', doc)
            self.assertIn('action="./visa/" method="get"', doc)
            self.assertIn('name="q"', doc)

    def test_rewrite_brand_adds_language_attributes(self):
        from pipeline.site import rewrite_brand

        with tempfile.TemporaryDirectory() as d:
            dest = Path(d) / "uk"
            dest.mkdir()
            page = dest / "index.html"
            page.write_text(
                '<div class="brand" title="United States"><span class="brand-text">英国</span></div>\n'
                '<canvas id="map" role="img" aria-label="Hex map of the contiguous United States"></canvas>\n'
                '<script type="module" src="js/main.js"></script>',
                encoding="utf-8",
            )
            rewrite_brand(dest, {"id": "uk", "title": "United Kingdom", "title_zh": "英国"})
            doc = page.read_text(encoding="utf-8")
            self.assertIn('data-zh="英国"', doc)
            self.assertIn('data-en="United Kingdom"', doc)
            self.assertIn('class="brand" title="United Kingdom"', doc)
            self.assertIn('aria-label="Hex map of United Kingdom"', doc)
            self.assertNotIn("contiguous United States", doc)
            self.assertIn("js/region-names.js", doc)
            self.assertLess(doc.index("js/region-names.js"), doc.index('type="module"'))

    def test_shared_engine_has_no_country_specific_almanac_copy(self):
        """The regional engine is one copy for every place: it must not claim to be the U.S.

        A region's data supplies the names and numbers; shared copy that hard-codes the
        United States (or translates it as China) is a regression seen live in the Almanac.
        """
        files = [
            ROOT / "engine" / "index.html",
            ROOT / "engine" / "js" / "i18n.js",
            ROOT / "engine" / "js" / "main.js",
            ROOT / "engine" / "js" / "ui" / "pedia.js",
            ROOT / "engine" / "js" / "ui" / "yieldReport.js",
            ROOT / "engine" / "js" / "ext" / "advisors" / "views" / "economy.js",
        ]
        for name in ("index.html", "js/i18n.js", "js/main.js"):
            files.extend(sorted(REGIONS.glob(f"*/web/overrides/{name}")))
        bad = [
            "This is the real United States",
            "Hex map of the contiguous United States",
            '"United States": "中国"',
        ]
        for path in files:
            text = path.read_text(encoding="utf-8")
            for needle in bad:
                self.assertNotIn(needle, text, f"{path.relative_to(ROOT)}: {needle}")

    def test_label_handles_paths_outside_the_repo(self):
        from pipeline.site import label

        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(label(Path(d)), str(Path(d).resolve()))

    def test_regional_almanac_is_translated_and_uses_region_wording(self):
        """The Almanac body is shared; every regional copy must translate it.

        The DOM overlay only translates strings in its dictionary, so a copy that
        drifts leaves English paragraphs on Chinese regional sites.
        """
        copies = [ROOT / "engine" / "js" / "i18n.js"]
        copies.extend(sorted(REGIONS.glob("*/web/overrides/js/i18n.js")))
        for path in copies:
            text = path.read_text(encoding="utf-8")
            for needle in (
                '"Ranks": "排名"',
                '"Regions": "一级区域"',
                '"States": "地区"',
                '"Energy": "能源"',
                '"刻度："',
                "地图采用等面积投影",
                "镜头用一个指标为地图重新着色",
                "搜索城市与地区",
            ):
                self.assertIn(needle, text, f"{path.relative_to(ROOT)}: {needle}")
            for stale in ('"States": "省份"', '"State": "省份"', "搜索城市与省份"):
                self.assertNotIn(stale, text, f"{path.relative_to(ROOT)}: {stale}")

    def test_regional_search_placeholder_mentions_regions(self):
        pages = [ROOT / "engine" / "index.html"]
        pages.extend(sorted(REGIONS.glob("*/web/overrides/index.html")))
        for path in pages:
            text = path.read_text(encoding="utf-8")
            self.assertIn("Search cities &amp; regions", text, path.relative_to(ROOT))
            self.assertNotIn("Search cities &amp; states", text, path.relative_to(ROOT))
        help_js = (ROOT / "engine" / "js" / "app" / "help.js").read_text(encoding="utf-8")
        self.assertIn("Search cities and regions", help_js)
        self.assertNotIn("Search cities and states", help_js)
        search_js = (ROOT / "engine" / "js" / "app" / "search.js").read_text(encoding="utf-8")
        self.assertIn("Search cities & regions", search_js)
        self.assertNotIn("Search cities & states", search_js)

    def test_service_worker_cache_version_is_bumped(self):
        for name in ("web/sw.js", "engine/sw.js"):
            text = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('const VERSION = "twifa-v4";', text, name)

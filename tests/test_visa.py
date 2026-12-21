"""The visa application guide data and static page."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"
DATA = json.loads((VISA / "data" / "guides.json").read_text(encoding="utf-8"))


def guides() -> list[dict]:
    return DATA["guides"]


class VisaGuideDataTest(unittest.TestCase):
    def test_guides_have_bilingual_disclaimer_and_required_regions(self):
        self.assertTrue(DATA["disclaimer_zh"].strip())
        self.assertTrue(DATA["disclaimer_en"].strip())
        ids = {g["id"] for g in guides()}
        self.assertGreaterEqual(len(ids), 3)
        self.assertTrue({"us", "ca", "uk", "eu", "au", "nz", "jp", "kr"} <= ids, ids)
        self.assertEqual(len(ids), len(guides()), "duplicate guide ids")

    def test_every_guide_has_official_sources_and_core_sections(self):
        from pipeline.site import all_meta

        metas = all_meta()
        for g in guides():
            rid = g["id"]
            self.assertEqual(rid, g["region_id"], rid)
            self.assertIn(g["region_id"], metas, rid)
            self.assertTrue(metas[g["region_id"]]["public"], rid)
            for key in ("title_zh", "title_en", "subtitle_zh", "subtitle_en",
                        "summary_zh", "summary_en", "updated_zh", "updated_en"):
                self.assertTrue(str(g.get(key, "")).strip(), f"{rid}: {key}")
            self.assertTrue(g.get("official_links"), rid)
            for link in g["official_links"]:
                self.assertTrue(link.get("url", "").startswith("https://"), (rid, link))
                self.assertTrue(link.get("label_zh") and link.get("label_en"), (rid, link))
            for section in ("types", "steps", "documents", "notes"):
                self.assertTrue(g.get(section), f"{rid}: {section}")
            for step in g["steps"]:
                for key in ("title_zh", "title_en", "detail_zh", "detail_en"):
                    self.assertTrue(step.get(key), (rid, key))
            for doc in g["documents"]:
                for key in ("name_zh", "name_en", "detail_zh", "detail_en"):
                    self.assertTrue(doc.get(key), (rid, key))
            for note in g["notes"]:
                self.assertTrue(note.get("zh") and note.get("en"), rid)

    def test_page_is_self_contained_and_has_disclaimer(self):
        page = (VISA / "index.html").read_text(encoding="utf-8")
        script = (VISA / "visa.js").read_text(encoding="utf-8")
        css = (VISA / "visa.css").read_text(encoding="utf-8")
        self.assertIn('src="visa.js"', page)
        self.assertIn('href="visa.css"', page)
        self.assertIn('fetch("data/guides.json")', script)
        self.assertIn('id="disclaimer"', page)
        self.assertNotIn("innerHTML", script)
        self.assertNotIn("<script src=\"http", page)
        for needle in (".guide-layout", ".official-link", "@media"):
            self.assertIn(needle, css)

    def test_region_pages_get_a_visa_guide_link(self):
        from pipeline.site import rewrite_visa_link

        for rid, expected in (("ca", "../visa/?guide=ca"), ("jp", "../visa/?guide=jp"), ("afr", "../visa/")):
            with tempfile.TemporaryDirectory() as tmp:
                dest = Path(tmp)
                page = dest / "index.html"
                page.write_text('<div class="tb-buttons"><button id="btn-share"></button></div>', encoding="utf-8")
                rewrite_visa_link(dest, {"id": rid})
                doc = page.read_text(encoding="utf-8")
                self.assertIn('id="btn-visa"', doc)
                self.assertIn(f'href="{expected}"', doc)
                self.assertIn("Visa guide", doc)

    def test_assembler_copies_visa_and_landing_links_it(self):
        from pipeline import package, site

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            self.assertTrue((dest / "index.html").is_file())
            self.assertTrue((dest / "visa.css").is_file())
            self.assertTrue((dest / "visa.js").is_file())
            self.assertTrue((dest / "data" / "guides.json").is_file())
            site.write_landing(out, list(site.all_meta().values()))
            landing = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn('href="./visa/"', landing)
            self.assertIn("Visa guides", landing)

        self.assertIn("visa", package.SOURCE_ITEMS)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/"', live)
        self.assertIn('"/visa/data/guides.json"', live)
        world = (ROOT / "world" / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="../visa/"', world)


if __name__ == "__main__":
    unittest.main()

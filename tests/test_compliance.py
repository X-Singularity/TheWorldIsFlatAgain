import json
import tempfile
import unittest
from pathlib import Path

from pipeline import site

ROOT = Path(__file__).resolve().parent.parent
BANNER = '<div id="map-notice" role="note">原型演示：非官方、未经审图。 · Prototype.</div>'


class ChinaComplianceTests(unittest.TestCase):
    def _build(self, html: str, compliance: dict) -> str:
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            (dest / "index.html").write_text(html, encoding="utf-8")
            site.rewrite_compliance(dest, {"id": "china", "compliance": compliance})
            return (dest / "index.html").read_text(encoding="utf-8")

    def test_china_ships_the_prototype_until_review(self):
        meta = json.loads((ROOT / "regions" / "china" / "region.json").read_text(encoding="utf-8"))
        compliance = meta["compliance"]
        self.assertFalse(compliance["enabled"])
        self.assertEqual(compliance["review_number"], "")
        self.assertEqual(compliance["attribution"], "")
        self.assertTrue((ROOT / "docs" / "china-compliance.md").is_file())

    def test_enabled_renders_the_review_notice(self):
        doc = self._build(
            BANNER,
            {
                "enabled": True,
                "review_number": "GS(2026)0001号",
                "attribution": "天地图",
            },
        )
        self.assertIn("审图号：GS(2026)0001号", doc)
        self.assertIn("Map review no. GS(2026)0001号", doc)
        self.assertIn("天地图", doc)
        self.assertNotIn("Prototype", doc)
        self.assertNotIn("未经审图", doc)

    def test_disabled_keeps_the_prototype(self):
        text = "原型演示：非官方、未经审图。 · Prototype."
        doc = self._build(BANNER, {"enabled": False})
        self.assertIn(text, doc)

    def test_missing_review_fields_fail_the_build(self):
        for compliance in (
            {"enabled": True, "attribution": "天地图"},
            {"enabled": True, "review_number": "GS(2026)0001号"},
            {"enabled": True, "review_number": " ", "attribution": "天地图"},
        ):
            with self.subTest(compliance=compliance), self.assertRaises(SystemExit):
                self._build(BANNER, compliance)

    def test_notice_is_inserted_when_the_page_has_none(self):
        doc = self._build(
            '<div id="loading">Surveying…</div>',
            {"enabled": True, "review_number": "GS(2026)0001号", "attribution": "天地图"},
        )
        self.assertIn('id="map-notice"', doc)
        self.assertLess(doc.index('id="map-notice"'), doc.index('id="loading"'))

    def test_attribution_is_escaped(self):
        doc = self._build(
            BANNER,
            {
                "enabled": True,
                "review_number": "GS(2026)0001号",
                "attribution": "<b>天地图 & Co</b>",
            },
        )
        self.assertIn("&lt;b&gt;天地图 &amp; Co&lt;/b&gt;", doc)
        self.assertNotIn("<b>天地图", doc)

    def test_regions_without_compliance_are_untouched(self):
        doc = self._build(BANNER, {})
        self.assertIn("Prototype", doc)


if __name__ == "__main__":
    unittest.main()

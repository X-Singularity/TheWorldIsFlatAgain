import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from pipeline import site

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "regions" / "china" / "web" / "overrides" / "official"


class ChinaOfficialPageTests(unittest.TestCase):
    def test_page_is_the_official_basemap_only(self):
        html = (PAGE / "index.html").read_text(encoding="utf-8")
        app = (PAGE / "app.js").read_text(encoding="utf-8")
        self.assertIn('href="style.css"', html)
        self.assertIn('src="app.js"', html)
        self.assertIn('src="config.js"', html)
        self.assertIn("https://api.tianditu.gov.cn/api?v=4.0", app)
        self.assertIn("new T.Map", app)
        self.assertIn('new T.TileLayer("vec_w")', app)
        self.assertIn('new T.TileLayer("cva_w")', app)
        self.assertNotIn("innerHTML", app)
        for forbidden in ("world.json", "states.json", "cities.json", "<svg"):
            self.assertNotIn(forbidden, app, forbidden)
        self.assertIn("未添加自定义边界", html)

    def test_no_key_is_committed(self):
        self.assertFalse((PAGE / "config.js").exists())
        ignored = (ROOT / ".gitignore").read_text(encoding="utf-8")
        self.assertIn("regions/china/web/overrides/official/config.js", ignored)

    def test_config_is_generated_from_the_environment(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            (dest / "official").mkdir()
            with mock.patch.dict(os.environ, {"TIANDITU_KEY": 'a"b'}):
                site.write_tianditu_config(dest)
            text = (dest / "official" / "config.js").read_text(encoding="utf-8")
            self.assertEqual(text, 'window.TIANDITU_KEY = "a\\"b";\n')
            self.assertIn("a", text)
            self.assertNotIn("a\"b", text)

    def test_empty_key_is_allowed(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            (dest / "official").mkdir()
            with mock.patch.dict(os.environ, {"TIANDITU_KEY": ""}):
                site.write_tianditu_config(dest)
            self.assertIn("window.TIANDITU_KEY = \"\";", (dest / "official" / "config.js").read_text())

    def test_no_config_without_the_page(self):
        with tempfile.TemporaryDirectory() as tmp:
            site.write_tianditu_config(Path(tmp))
            self.assertFalse((Path(tmp) / "official").exists())

    def test_assembler_copies_the_page_and_config(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            with mock.patch.dict(os.environ, {"TIANDITU_KEY": "test-key"}):
                dest = site.assemble(site.all_meta()["china"], out)
            self.assertTrue((dest / "official" / "index.html").is_file())
            self.assertTrue((dest / "official" / "style.css").is_file())
            self.assertTrue((dest / "official" / "app.js").is_file())
            config = (dest / "official" / "config.js").read_text(encoding="utf-8")
            self.assertEqual(config, 'window.TIANDITU_KEY = "test-key";\n')
            html = (dest / "index.html").read_text(encoding="utf-8")
            self.assertIn("Official basemap", html)

    def test_landing_and_workflow_link_the_page(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            site.write_landing(out, list(site.all_meta().values()))
            landing = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn('href="./china/official/"', landing)
        workflow = (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
        self.assertIn("secrets.TIANDITU_KEY", workflow)
        self.assertIn("TIANDITU_KEY", workflow)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/china/official/"', live)
        self.assertIn('"/china/official/config.js"', live)

    def test_docs_describe_the_accepted_route(self):
        doc = (ROOT / "docs" / "china-compliance.md").read_text(encoding="utf-8")
        self.assertIn("/china/official/", doc)
        self.assertIn("TIANDITU_KEY", doc)
        self.assertIn("no custom", doc.lower())


if __name__ == "__main__":
    unittest.main()

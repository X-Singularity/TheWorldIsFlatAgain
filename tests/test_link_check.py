"""The official-link checker used by the weekly Link check workflow."""

from __future__ import annotations

import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("check_links", ROOT / "tools" / "check_links.py")
check_links = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(check_links)


class LinkCheckTest(unittest.TestCase):
    def test_collects_and_deduplicates_official_urls(self):
        guides = {
            "guides": [
                {"id": "aa", "official_links": [{"url": "https://example.org/a"}, {"url": "http://example.org/b"}]},
                {"id": "bb", "official_links": [{"url": "https://example.org/a"}, {"url": "files/local.pdf"}],
                 "country_portals": [{"id": "fr", "links": [{"url": "https://example.org/portal"}]}],
                 "extended_links": [{"url": "files/local.pdf", "source_url": "https://example.org/source"}]},
            ]
        }
        plan = {
            "regions": {
                "cc": {
                    "pathways": [{"id": "cc-study", "official_url": "https://example.org/a"}],
                    "graduate_routes": {"steps": [{"id": "cc-grad", "official_url": "https://example.org/grad"}]},
                },
            }
        }
        urls = dict(check_links.collect_urls(guides, plan))
        self.assertEqual(set(urls), {"https://example.org/a", "http://example.org/b", "https://example.org/portal", "https://example.org/grad", "https://example.org/source"})
        self.assertEqual(urls["https://example.org/a"], ["guide:aa", "guide:bb", "plan:cc:cc-study"])
        self.assertEqual(urls["https://example.org/portal"], ["guide:bb:portal:fr"])
        self.assertEqual(urls["https://example.org/source"], ["guide:bb:extended:files/local.pdf"])

    def test_classifies_statuses(self):
        self.assertEqual(check_links.classify(200), "ok")
        self.assertEqual(check_links.classify(302), "ok")
        self.assertEqual(check_links.classify(404), "dead")
        self.assertEqual(check_links.classify(410), "dead")
        self.assertEqual(check_links.classify(429), "warn")
        self.assertEqual(check_links.classify(503), "warn")
        self.assertEqual(check_links.classify(None), "warn")

    def test_committed_data_has_structured_urls(self):
        guides = check_links.load_json(ROOT / "visa" / "data" / "guides.json")
        plan = check_links.load_json(ROOT / "visa" / "data" / "plan.json")
        entries = check_links.collect_urls(guides, plan)
        self.assertGreater(len(entries), 20)
        for _, origins in entries:
            self.assertTrue(origins)

    def test_weekly_workflow_runs_the_checker(self):
        workflow = (ROOT / ".github" / "workflows" / "link-check.yml").read_text(encoding="utf-8")
        self.assertIn('cron: "30 6 * * 1"', workflow)
        self.assertIn("workflow_dispatch", workflow)
        self.assertIn("python tools/check_links.py", workflow)
        self.assertNotIn("${{ github.event", workflow)


if __name__ == "__main__":
    unittest.main()

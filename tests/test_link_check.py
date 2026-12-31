"""The official-link checker used by the weekly Link check workflow."""

from __future__ import annotations

import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("check_links", ROOT / "tools" / "check_links.py")
check_links = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(check_links)
ISSUE_SPEC = importlib.util.spec_from_file_location("link_check_issue", ROOT / "tools" / "link_check_issue.py")
link_check_issue = importlib.util.module_from_spec(ISSUE_SPEC)
ISSUE_SPEC.loader.exec_module(link_check_issue)


class LinkCheckTest(unittest.TestCase):
    def test_collects_and_deduplicates_official_urls(self):
        guides = {
            "guides": [
                {"id": "aa", "official_links": [{"url": "https://example.org/a"}, {"url": "http://example.org/b"}]},
                {"id": "bb", "official_links": [{"url": "https://example.org/a"}, {"url": "files/local.pdf"}],
                 "country_portals": [{"id": "fr", "links": [{"url": "https://example.org/portal"}]}],
                 "extended_links": [{"url": "files/local.pdf", "source_url": "https://example.org/source"}],
                 "invitation_letters": {"groups": [{"items": [
                     {"name_en": "Example Expo", "url": "https://example.org/expo"},
                     {"name_en": "Missing URL"},
                 ]}]}},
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
        self.assertEqual(set(urls), {"https://example.org/a", "http://example.org/b", "https://example.org/portal", "https://example.org/grad", "https://example.org/source", "https://example.org/expo"})
        self.assertEqual(urls["https://example.org/a"], ["guide:aa", "guide:bb", "plan:cc:cc-study"])
        self.assertEqual(urls["https://example.org/portal"], ["guide:bb:portal:fr"])
        self.assertEqual(urls["https://example.org/source"], ["guide:bb:extended:files/local.pdf"])
        self.assertEqual(urls["https://example.org/expo"], ["guide:bb:invitation:Example Expo"])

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

    def test_build_report_and_history(self):
        results = [
            ("https://example.org/ok", ["guide:us"], 200, "HEAD", ""),
            ("https://example.org/dead", ["plan:ca:ca-study"], 404, "GET", "HTTP 404"),
            ("https://example.org/warn", ["guide:ca"], None, "GET", "timeout"),
        ]
        report = check_links.build_report(results, generated_at="2026-12-24T00:00:00Z")
        self.assertEqual(report["counts"], {"total": 3, "ok": 1, "warn": 1, "dead": 1})
        self.assertEqual([item["url"] for item in report["dead"]], ["https://example.org/dead"])
        self.assertEqual([item["url"] for item in report["warnings"]], ["https://example.org/warn"])
        self.assertEqual(report["dead"][0]["origins"], ["plan:ca:ca-study"])

        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "history.json"
            for index in range(4):
                entry = {"generated_at": f"2026-12-2{index}T00:00:00Z", "total": 3, "ok": 2, "warn": 0, "dead": index == 1}
                payload = check_links.append_history(path, entry, limit=3)
            self.assertEqual(len(payload["entries"]), 3)
            self.assertEqual([e["generated_at"] for e in payload["entries"]], [
                "2026-12-21T00:00:00Z", "2026-12-22T00:00:00Z", "2026-12-23T00:00:00Z",
            ])
            same = check_links.append_history(path, {"generated_at": "2026-12-23T00:00:00Z", "dead": 0}, limit=3)
            self.assertEqual(len(same["entries"]), 3)
            self.assertEqual(same["entries"][-1]["dead"], 0)

            report["dead"][0]["url"] = "https://example.org/dead|pipe"
            summary = check_links.render_summary(report, payload)
            self.assertIn("## Link check summary", summary)
            self.assertIn("**3**", summary)
            self.assertIn("dead\\|pipe", summary)
            self.assertIn("### Warnings (1)", summary)
            self.assertIn("### Recent history", summary)
            self.assertIn("2026-12-23T00:00:00Z", summary)

    def test_cli_writes_report_history_and_summary(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            guides = tmp_path / "guides.json"
            plan = tmp_path / "plan.json"
            guides.write_text(json.dumps({"guides": [{"id": "aa", "official_links": [{"url": "https://example.org/a"}]}]}), encoding="utf-8")
            plan.write_text(json.dumps({"regions": {}}), encoding="utf-8")
            report_path = tmp_path / "report.json"
            history_path = tmp_path / "history.json"
            summary_path = tmp_path / "summary.md"
            args = [
                "--guides", str(guides), "--plan", str(plan), "--workers", "1",
                "--json", str(report_path), "--history", str(history_path),
                "--summary", str(summary_path),
            ]
            with mock.patch.object(check_links, "utc_now", side_effect=[
                "2026-12-24T00:00:00Z", "2026-12-24T01:00:00Z",
            ]):
                with mock.patch.object(check_links, "probe", return_value=(404, "GET", "HTTP 404")):
                    code = check_links.main(args)
                self.assertEqual(code, 1)
                report = json.loads(report_path.read_text(encoding="utf-8"))
                self.assertEqual(report["counts"]["dead"], 1)
                self.assertEqual(report["dead"][0]["url"], "https://example.org/a")
                self.assertIn("### Dead links", summary_path.read_text(encoding="utf-8"))
                history = check_links.load_history(history_path)
                self.assertEqual(len(history["entries"]), 1)
                self.assertEqual(history["entries"][0]["dead_urls"], ["https://example.org/a"])

                with mock.patch.object(check_links, "probe", return_value=(200, "HEAD", "")):
                    code = check_links.main(args)
                self.assertEqual(code, 0)
                history = check_links.load_history(history_path)
                self.assertEqual(len(history["entries"]), 2)
                self.assertEqual(history["entries"][-1]["dead"], 0)

    def test_issue_notification_bodies_and_actions(self):
        dead_report = {
            "generated_at": "2026-12-24T00:00:00Z",
            "counts": {"total": 2, "ok": 1, "warn": 0, "dead": 1},
            "dead": [{"url": "https://example.org/dead", "origins": ["guide:us"], "status": 404, "method": "GET", "detail": "HTTP 404"}],
            "warnings": [],
        }
        ok_report = {
            "generated_at": "2026-12-24T01:00:00Z",
            "counts": {"total": 2, "ok": 2, "warn": 0, "dead": 0},
            "dead": [],
            "warnings": [],
        }
        self.assertEqual(link_check_issue.issue_action(dead_report, None), "create")
        self.assertEqual(link_check_issue.issue_action(dead_report, {"number": 7}), "update")
        self.assertEqual(link_check_issue.issue_action(ok_report, {"number": 7}), "close")
        self.assertEqual(link_check_issue.issue_action(ok_report, None), "none")

        body = link_check_issue.build_issue_body(dead_report, "https://github.com/o/r/actions/runs/1")
        self.assertIn("**1** dead official link(s)", body)
        self.assertIn("https://example.org/dead", body)
        self.assertIn("guide:us", body)
        self.assertIn("View the workflow run", body)
        self.assertIn("automatically updated", body)
        recovered = link_check_issue.build_recovered_body(ok_report, "https://run")
        self.assertIn("reachable again", recovered)
        self.assertIn("**0** dead", recovered)
        self.assertEqual(
            link_check_issue.build_run_url({
                "GITHUB_SERVER_URL": "https://github.com",
                "GITHUB_REPOSITORY": "o/r",
                "GITHUB_RUN_ID": "9",
            }),
            "https://github.com/o/r/actions/runs/9",
        )

        with mock.patch.object(link_check_issue, "find_open_issue", return_value=None), \
                mock.patch.object(link_check_issue, "api_request", return_value={"number": 12}) as api:
            result = link_check_issue.sync_issue(dead_report, "o/r", "tok", run_url="https://run")
        self.assertEqual(result, {"action": "created", "number": 12})
        self.assertEqual(api.call_args.args[0], "POST")
        self.assertEqual(api.call_args.args[1], "/repos/o/r/issues")

        with mock.patch.object(link_check_issue, "find_open_issue", return_value={"number": 12}), \
                mock.patch.object(link_check_issue, "api_request", return_value={}) as api:
            result = link_check_issue.sync_issue(ok_report, "o/r", "tok", run_url="https://run")
        self.assertEqual(result, {"action": "closed", "number": 12})
        self.assertEqual(api.call_args.args[0], "PATCH")
        self.assertEqual(api.call_args.args[3]["state"], "closed")

    def test_weekly_workflow_runs_the_checker(self):
        workflow = (ROOT / ".github" / "workflows" / "link-check.yml").read_text(encoding="utf-8")
        self.assertIn('cron: "30 6 * * 1"', workflow)
        self.assertIn("workflow_dispatch", workflow)
        self.assertIn("python tools/check_links.py", workflow)
        self.assertIn("python tools/link_check_issue.py", workflow)
        for needle in (
            "issues: write",
            "link-check-report.json",
            "link-check-history.json",
            "link-check-summary.md",
            "GITHUB_STEP_SUMMARY",
            "continue-on-error: true",
            "steps.check.outcome",
        ):
            self.assertIn(needle, workflow)
        self.assertRegex(workflow, r"actions/cache/restore@v\d+")
        self.assertRegex(workflow, r"actions/cache/save@v\d+")
        self.assertRegex(workflow, r"actions/upload-artifact@v\d+")
        self.assertNotIn("${{ github.event", workflow)


if __name__ == "__main__":
    unittest.main()

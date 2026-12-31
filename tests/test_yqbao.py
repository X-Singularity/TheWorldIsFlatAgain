"""The installable 易签宝 (Yiqianbao) visa-assistant PWA."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
YQBAO = ROOT / "yqbao"


class YqbaoAppTest(unittest.TestCase):
    def test_pwa_shell_files_and_manifest(self):
        for name in ("index.html", "app.css", "app.js", "manifest.webmanifest", "sw.js",
                     "icons/icon-192.png", "icons/icon-512.png", "README.md"):
            self.assertTrue((YQBAO / name).is_file(), name)
        manifest = json.loads((YQBAO / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertEqual(manifest["display"], "standalone")
        self.assertEqual(manifest["start_url"], "./")
        self.assertEqual(manifest["scope"], "./")
        self.assertIn("易签宝", manifest["name"])
        self.assertEqual({icon["sizes"] for icon in manifest["icons"]}, {"192x192", "512x512"})
        for icon in manifest["icons"]:
            path = YQBAO / icon["src"]
            self.assertTrue(path.is_file(), icon["src"])
            self.assertEqual(path.read_bytes()[:8], b"\x89PNG\r\n\x1a\n")

        page = (YQBAO / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="manifest.webmanifest"', page)
        self.assertIn('href="app.css"', page)
        self.assertIn('src="../visa/local-backup.js"', page)
        self.assertIn('src="../visa/timeline-ics.js"', page)
        self.assertIn('src="app.js"', page)
        self.assertIn('id="lang"', page)
        self.assertIn('id="view"', page)
        self.assertIn('id="pwa-notices"', page)
        self.assertEqual(page.count('class="tab"'), 5)
        for tab in ("home", "guides", "my", "plan", "more"):
            self.assertIn(f'data-tab="{tab}"', page)
        self.assertNotIn('<script src="http', page)
        self.assertIn('apple-mobile-web-app-capable', page)

    def test_app_reuses_visa_data_and_local_storage_keys(self):
        script = (YQBAO / "app.js").read_text(encoding="utf-8")
        css = (YQBAO / "app.css").read_text(encoding="utf-8")
        for needle in (
            "../visa/data/guides.json",
            "../visa/data/plan.json",
            "../visa/data/universities.json",
            "twifa.checklist.v1.",
            "twifa.timeline.v1.",
            "yqbao.my.v1",
            "usaciv.lang",
            "serviceWorker.register(\"sw.js\")",
            "../visa/plan.html",
            "guide/",
            "guideTags",
            "guide.tags",
            "guideUpdatedDate",
            "dest-updated",
            "Guide updated {date}",
            "TWIFABackup",
            "exportLocalBackup",
            "handleLocalImport",
            "applyLocalImport",
            "pendingImport",
            "import-preview",
            "TWIFATimelineIcs",
            "buildTimelineIcs",
            "timeline-ics-btn",
            "Export calendar (.ics)",
            "guideProgress",
            "progressOverviewSection",
            "progressCard",
            "countdownLabel",
            "progress-overview",
            "progress-card",
            "compareTitle",
            "comparePick",
            "buildCompareTable",
            "renderCompareView",
            "copyCompareSummary",
            "parts[0] === \"compare\"",
            "compare-bar",
            "dest-compare",
            "renderInvitationSection",
            "renderDeepService",
            "LOCK_KEY",
            "ensureUnlocked",
            "showLockScreen",
            "hashPin",
            "lock-input",
            "buildGuideToc",
            "guide-toc",
            "toc-link",
            "deep_service",
            "startWizardSection",
            "start-wizard",
            "wizard-start",
            "startTitle",
            "deepService",
            "invitationLetters",
            "invitationApply",
            "invitationSite",
            "formReference",
            "scanTool",
            "interviewPrep",
            "letterTemplates",
            "prepareCenter",
            "statusTracker",
            "renderAdminProcessing",
            "renderB1B2Purposes",
            "renderStudentLeaveLetter",
            "administrative_processing",
            "b1b2_purposes",
            "student_leave_letter",
            "beforeinstallprompt",
            "appinstalled",
            "promptInstall",
            "setupServiceWorker",
            "renderPwaNotices",
            "updatefound",
            "controllerchange",
            "updateAvailable",
            "offlineNotice",
            "installIos",
            "innerHTML",
        ):
            if needle == "innerHTML":
                self.assertNotIn(needle, script)
            else:
                self.assertIn(needle, script)
        self.assertNotIn("POST", script)
        self.assertNotIn("XMLHttpRequest", script)
        for needle in ("clearLocalData", "window.confirm", "readChecks", "writeChecks",
                       "readTimeline", "computeTimeline", "toggleMy", "local-first"):
            self.assertIn(needle, script)
        for needle in ("@media", ".tabbar", ".dest-grid", ".dest-updated", ".import-preview", ".backup-actions", ".timeline-actions", ".progress-bar", ".progress-overview", ".progress-line", ".compare-table", ".compare-bar", ".dest-compare", ".invite-grid", ".invite-card", ".app-lock", ".lock-input", ".guide-toc", ".toc-link", ".invite-status", ".invite-site", ".deep-service", ".sample-box", ".template-box", ".pwa-notices", ".notice-update", ".notice-offline", "prefers-reduced-motion", "env(safe-area-inset-bottom)"):
            self.assertIn(needle, css)

    def test_service_worker_caches_shell_and_data(self):
        sw = (YQBAO / "sw.js").read_text(encoding="utf-8")
        for needle in (
            "yqbao-v17",
            "caches.open",
            "./index.html",
            "./app.js",
            "../visa/local-backup.js",
            "../visa/timeline-ics.js",
            "../visa/data/guides.json",
            "../visa/data/plan.json",
            "../visa/data/universities.json",
            "skipWaiting",
            "clients.claim",
            "request.mode === \"navigate\"",
        ):
            self.assertIn(needle, sw)

    def test_assembler_copies_yqbao_and_landing_links_it(self):
        from pipeline import package, site

        self.assertTrue(site.YQBAO.is_dir())
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_yqbao(out)
            for name in ("index.html", "app.css", "app.js", "manifest.webmanifest", "sw.js",
                         "privacy.html", "icons/icon-192.png", "icons/icon-512.png"):
                self.assertTrue((dest / name).is_file(), name)
            # The app fetches sibling data from the assembled /visa/data directory.
            self.assertFalse((dest / "data" / "guides.json").exists())
            site.write_landing(out, list(site.all_meta().values()))
            landing = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn('href="./yqbao/"', landing)
            self.assertIn('class="card app"', landing)
            self.assertIn("易签宝", landing)
            self.assertIn("manifest", (dest / "index.html").read_text(encoding="utf-8"))

        self.assertIn("yqbao", package.SOURCE_ITEMS)
        source_files = {
            f.relative_to(ROOT).as_posix()
            for f in package._files(ROOT, package.SOURCE_ITEMS, package.SKIP_PATHS)
        }
        for name in ("yqbao/app.js", "yqbao/index.html", "yqbao/manifest.webmanifest",
                     "yqbao/sw.js", "yqbao/icons/icon-192.png", "yqbao/README.md"):
            self.assertIn(name, source_files)

    def test_live_checks_cover_yqbao(self):
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        for needle in ('"/yqbao/"', '"/yqbao/manifest.webmanifest"', '"/yqbao/sw.js"'):
            self.assertIn(needle, live)

    def test_check_site_requires_the_pwa_files(self):
        from tools import check_site

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            dest = root / "yqbao"
            dest.mkdir()
            for name in ("index.html", "app.css", "app.js", "manifest.webmanifest", "sw.js"):
                (dest / name).write_text("", encoding="utf-8")
            (dest / "manifest.webmanifest").write_text(
                json.dumps({"icons": [{"src": "icons/icon-192.png"}]}), encoding="utf-8"
            )
            problems = check_site.check(root)
            self.assertTrue(any("icons/icon-192.png missing" in p for p in problems), problems)
            self.assertTrue(any("manifest.webmanifest -> icons/icon-192.png" in p for p in problems), problems)

    def test_readme_mentions_the_app(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("易签宝", readme)
        self.assertIn("yqbao/", readme)


if __name__ == "__main__":
    unittest.main()

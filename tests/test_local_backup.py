"""Shared local JSON backup helper for /visa/ and /yqbao/."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BACKUP = ROOT / "visa" / "local-backup.js"


class LocalBackupTest(unittest.TestCase):
    def test_shared_script_contract(self):
        script = BACKUP.read_text(encoding="utf-8")
        for needle in (
            'const FORMAT = "twifa-local-backup"',
            "const VERSION = 1",
            "twifa.checklist.v1.",
            "twifa.timeline.v1.",
            "yqbao.my.v1",
            "twifa.profile.v1",
            "twifa.interview.v1",
            "twifa.letters.v1",
            "twifa.appstatus.v1",
            "function collect()",
            "function parse(raw)",
            "function summary(backup)",
            "function apply(raw, mode",
            'mode === "replace"',
            "window.TWIFABackup",
            "checklists",
            "timelines",
            "data.my",
            "normalizeProfile",
            "normalizeInterview",
            "normalizeLetters",
            "normalizeAppStatus",
            "profileFields",
            "interviewAnswers",
            "interviewChecked",
            "lettersFields",
            "statusRecords",
            "invalid-json",
            "unsupported-version",
            "invalid-format",
        ):
            self.assertIn(needle, script)
        self.assertNotIn("innerHTML", script)
        self.assertNotIn("fetch(", script)

    def test_pages_load_and_ship_the_shared_helper(self):
        from pipeline import site

        visa_index = (ROOT / "visa" / "index.html").read_text(encoding="utf-8")
        yqbao_index = (ROOT / "yqbao" / "index.html").read_text(encoding="utf-8")
        self.assertIn('<script src="local-backup.js"></script>', visa_index)
        self.assertIn('<script src="../visa/local-backup.js"></script>', yqbao_index)
        for page_id in ("backup-export", "backup-import", "backup-file", "backup-status", "backup-preview"):
            self.assertIn(f'id="{page_id}"', visa_index)
        sw = (ROOT / "yqbao" / "sw.js").read_text(encoding="utf-8")
        self.assertIn('"../visa/local-backup.js"', sw)
        self.assertIn('VERSION = "yqbao-v15"', sw)

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            visa_dest = site.assemble_visa(out)
            self.assertTrue((visa_dest / "local-backup.js").is_file())
            yqbao_dest = site.assemble_yqbao(out)
            self.assertTrue((yqbao_dest / "index.html").is_file())
            self.assertTrue((out / "visa" / "local-backup.js").is_file())

    def test_docs_mention_backup_format(self):
        visa_readme = (ROOT / "visa" / "README.md").read_text(encoding="utf-8")
        yqbao_readme = (ROOT / "yqbao" / "README.md").read_text(encoding="utf-8")
        self.assertIn("twifa-local-backup", visa_readme)
        self.assertIn("twifa-local-backup", yqbao_readme)
        self.assertIn("twifa.profile.v1", visa_readme)
        self.assertIn("twifa.appstatus.v1", visa_readme)
        self.assertIn("profile", yqbao_readme)
        self.assertIn("appstatus", yqbao_readme)
        self.assertIn("merge", visa_readme.lower())
        self.assertIn("replace", yqbao_readme.lower())


if __name__ == "__main__":
    unittest.main()

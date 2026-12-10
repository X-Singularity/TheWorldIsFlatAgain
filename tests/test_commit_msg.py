"""The commit-message formatter and validator."""

from __future__ import annotations

import unittest

from tools.commit_msg import WIDTH, format_message, problems


class CommitMessageTest(unittest.TestCase):
    def test_inserts_the_missing_blank_line(self):
        self.assertEqual(format_message("fix: x\nbody text\n"), "fix: x\n\nbody text\n")

    def test_wraps_the_body_and_keeps_the_subject(self):
        out = format_message("feat: x\n\n" + "word " * 40)
        lines = out.splitlines()
        self.assertEqual(lines[0], "feat: x")
        self.assertEqual(lines[1], "")
        self.assertTrue(all(len(line) <= WIDTH for line in lines))

    def test_preserves_trailers(self):
        out = format_message("feat: x\n\nbody\n\nCo-Authored-By: A <a@example.com>\n")
        self.assertIn("Co-Authored-By: A <a@example.com>", out.splitlines())

    def test_separates_trailers_without_a_blank_line(self):
        out = format_message("feat: x\nbody\nCo-Authored-By: A <a@example.com>\n")
        self.assertEqual(
            out.splitlines(),
            ["feat: x", "", "body", "", "Co-Authored-By: A <a@example.com>"],
        )

    def test_preserves_code_blocks(self):
        code = "    " + "x" * 90
        out = format_message(f"docs: x\n\nintro\n\n{code}\n")
        self.assertIn(code, out.splitlines())

    def test_flags_a_long_subject(self):
        issues = problems("x" * (WIDTH + 1) + "\n")
        self.assertTrue(any("subject" in issue for issue in issues))

    def test_a_clean_message_has_no_problems(self):
        self.assertEqual(problems("feat: x\n\nshort body\n"), [])


if __name__ == "__main__":
    unittest.main()

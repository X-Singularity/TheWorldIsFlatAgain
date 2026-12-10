#!/usr/bin/env python3
"""Normalize and validate commit messages.

    python tools/commit_msg.py --format .git/COMMIT_EDITMSG
    python tools/commit_msg.py --check  .git/COMMIT_EDITMSG

The `commit-msg` hook calls `--format`. Rules:

  * the subject is one line, at most 72 characters, in the imperative mood;
  * one blank line separates the subject from the body;
  * body paragraphs are wrapped at 72 columns, while code blocks, trailers and
    long URLs are preserved;
  * trailers such as `Co-Authored-By:` stay on their own line at the end.

Existing history is never rewritten.
"""

from __future__ import annotations

import argparse
import re
import sys
import textwrap
from pathlib import Path

WIDTH = 72
COMMENT = "#"
TRAILER = re.compile(r"^[A-Za-z0-9-]+:\s")
URL = re.compile(r"https?://\S+")
BULLET = re.compile(r"^(\s*(?:[-*+]|\d+\.)\s+)(.*)$")


def _visible_lines(text: str) -> list[str]:
    lines = [line.rstrip() for line in text.splitlines() if not line.startswith(COMMENT)]
    while lines and not lines[0]:
        lines.pop(0)
    while lines and not lines[-1]:
        lines.pop()
    return lines


def _wrap_line(line: str, width: int = WIDTH) -> list[str]:
    if line.startswith(("    ", "\t")):
        return [line.rstrip()]  # indented code block
    match = BULLET.match(line)
    if match:
        prefix, content = match.group(1), match.group(2)
        wrapped = textwrap.wrap(
            content,
            width=width,
            initial_indent=prefix,
            subsequent_indent=" " * len(prefix),
            break_long_words=False,
            break_on_hyphens=False,
        )
        return wrapped or [prefix.rstrip()]
    wrapped = textwrap.wrap(
        line.strip(),
        width=width,
        break_long_words=False,
        break_on_hyphens=False,
    )
    return wrapped or [line.strip()]


def format_message(text: str, width: int = WIDTH) -> str:
    lines = _visible_lines(text)
    if not lines:
        return ""
    subject = lines[0].strip()
    body = lines[1:]
    while body and not body[0]:
        body.pop(0)

    blocks: list[list[str]] = []
    current: list[str] = []
    for line in body:
        if not line.strip():
            if current:
                blocks.append(current)
                current = []
            continue
        current.append(line)
    if current:
        blocks.append(current)

    out = [subject, ""]
    for index, block in enumerate(blocks):
        trailer_at = next(
            (i for i, line in enumerate(block) if TRAILER.match(line.strip())),
            None,
        )
        if trailer_at == 0:
            out.extend(line.strip() for line in block)
        elif trailer_at is None:
            for line in block:
                out.extend(_wrap_line(line, width))
        else:
            for line in block[:trailer_at]:
                out.extend(_wrap_line(line, width))
            out.append("")
            out.extend(line.strip() for line in block[trailer_at:])
        if index != len(blocks) - 1:
            out.append("")
    return "\n".join(out).strip("\n") + "\n"


def problems(text: str, width: int = WIDTH) -> list[str]:
    lines = _visible_lines(text)
    if not lines:
        return ["message is empty"]

    issues: list[str] = []
    subject = lines[0]
    if len(subject) > width:
        issues.append(f"subject is {len(subject)} characters (max {width})")
    if subject != subject.strip():
        issues.append("subject has leading or trailing whitespace")
    if len(lines) > 1 and lines[1].strip():
        issues.append("body must be separated from the subject by a blank line")

    in_code = False
    for number, line in enumerate(lines[2:], start=3):
        if line.startswith(("    ", "\t")):
            in_code = True
            continue
        if in_code and not line.strip():
            in_code = False
            continue
        if in_code or TRAILER.match(line.strip()):
            continue
        if URL.search(line) and len(line) > width:
            continue
        if len(line) > width:
            issues.append(f"line {number} is {len(line)} characters (max {width})")
    return issues


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--format", action="store_true", help="rewrite the file in place")
    group.add_argument("--check", action="store_true", help="print problems; exit 1 if any")
    parser.add_argument("file")
    args = parser.parse_args(argv[1:])

    path = Path(args.file)
    text = path.read_text(encoding="utf-8")

    if args.format:
        formatted = format_message(text)
        if formatted != text:
            path.write_text(formatted, encoding="utf-8")
        issues = problems(formatted)
        if issues:
            print("commit message:", file=sys.stderr)
            for issue in issues:
                print(f"  - {issue}", file=sys.stderr)
            return 1
        return 0

    issues = problems(text)
    for issue in issues:
        print(issue)
    return 1 if issues else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

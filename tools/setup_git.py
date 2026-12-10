#!/usr/bin/env python3
"""Enable the repository's commit-message hook and template.

    uv run python tools/setup_git.py

Run once per clone. It sets `core.hooksPath` to `.githooks` and
`commit.template` to `.gitmessage`; existing history is untouched.
"""

from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run(*args: str) -> None:
    subprocess.run(["git", "-C", str(ROOT), *args], check=True)


if __name__ == "__main__":
    run("config", "core.hooksPath", ".githooks")
    run("config", "commit.template", ".gitmessage")
    print("enabled .githooks/commit-msg and .gitmessage")

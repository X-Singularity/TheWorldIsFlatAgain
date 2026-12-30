#!/usr/bin/env python3
"""Copy the latest assembled web app into the iOS shell's www/ directory.

Run from the repository root after ``python -m pipeline site build``:

    python3 mobile/yiqianbao/scripts/sync_web.py
"""

from __future__ import annotations

import argparse
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_SITE = ROOT / "_site"
DEFAULT_DEST = ROOT / "mobile" / "yiqianbao" / "www"

INDEX_HTML = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>易签宝 · Visa Assistant</title>
<meta http-equiv="refresh" content="0; url=yqbao/index.html">
<style>html,body{margin:0;background:#0c141c;color:#e8eef4;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;display:grid;place-items:center;min-height:100vh}a{color:#8fc7ff}</style>
</head>
<body>
<p><a href="yqbao/index.html">打开易签宝 · Open Yiqianbao</a></p>
</body>
</html>
"""


def _ignore_site_big_pdf(directory: str, names: list[str]) -> set[str]:
    if Path(directory).name == "files" and "VisitTheUSA.pdf" in names:
        return {"VisitTheUSA.pdf"}
    return set()


def sync(site: Path, dest: Path) -> None:
    site = site.resolve()
    dest = dest.resolve()
    for name in ("yqbao", "visa", "world"):
        src = site / name
        if not src.is_dir():
            raise SystemExit(f"missing assembled directory: {src}")
    if not (site / "yqbao" / "index.html").is_file():
        raise SystemExit(f"missing app shell: {site / 'yqbao' / 'index.html'}")

    dest.mkdir(parents=True, exist_ok=True)
    for name in ("yqbao", "visa", "world"):
        target = dest / name
        if target.exists():
            shutil.rmtree(target)
    shutil.copytree(site / "yqbao", dest / "yqbao")
    shutil.copytree(site / "visa", dest / "visa", ignore=_ignore_site_big_pdf)
    shutil.copytree(site / "world", dest / "world")
    (dest / "index.html").write_text(INDEX_HTML, encoding="utf-8")

    count = sum(1 for p in dest.rglob("*") if p.is_file())
    print(f"synced {site} -> {dest} ({count} files)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, default=DEFAULT_SITE)
    parser.add_argument("--dest", type=Path, default=DEFAULT_DEST)
    args = parser.parse_args()
    sync(args.site, args.dest)


if __name__ == "__main__":
    main()

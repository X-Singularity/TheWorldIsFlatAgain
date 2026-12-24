#!/usr/bin/env python3
"""Fail if an assembled site has broken local references or a missing core file.

    uv run python tools/check_site.py _site

Run after `python -m pipeline site build`; the Pages workflow does both.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

LOCAL_PREFIXES = ("http://", "https://", "data:", "#", "mailto:", "javascript:", "//")


def check(root: Path) -> list[str]:
    problems: list[str] = []
    pages = sorted(root.rglob("*.html"))
    for page in pages:
        text = page.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r'(?:src|href)="([^"]+)"', text):
            url = m.group(1)
            if url.startswith(LOCAL_PREFIXES):
                continue
            url = url.split("?")[0].split("#")[0]
            if url and not (page.parent / url).resolve().exists():
                problems.append(f"{page.relative_to(root)} -> {url}")
    for d in sorted(p for p in root.iterdir() if p.is_dir()):
        if d.name == "yqbao":
            required = [
                "index.html", "app.css", "app.js", "manifest.webmanifest", "sw.js",
                "icons/icon-192.png", "icons/icon-512.png",
            ]
        else:
            data_file = "data/guides.json" if d.name == "visa" else "data/world.json"
            required = ["index.html", data_file]
            if d.name not in {"visa", "world"}:
                required.append("data/universities.json")
        for need in required:
            if not (d / need).exists():
                problems.append(f"{d.relative_to(root)}/{need} missing")
        if d.name == "yqbao" and (d / "manifest.webmanifest").exists():
            try:
                manifest = json.loads((d / "manifest.webmanifest").read_text(encoding="utf-8"))
            except ValueError as exc:
                problems.append(f"{d.relative_to(root)}/manifest.webmanifest invalid JSON ({exc})")
            else:
                for icon in manifest.get("icons", []):
                    src = icon.get("src", "")
                    if src and not (d / src).exists():
                        problems.append(f"{d.relative_to(root)}/manifest.webmanifest -> {src}")
    return problems


def main(argv: list[str]) -> int:
    root = Path(argv[1] if len(argv) > 1 else "_site")
    if not root.is_dir():
        print(f"not a directory: {root}")
        return 1
    problems = check(root)
    if problems:
        print("\n".join(problems))
        return 1
    print(f"ok: {len(list(root.rglob('*.html')))} pages, {len([p for p in root.iterdir() if p.is_dir()])} sites")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

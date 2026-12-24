#!/usr/bin/env python3
"""Check official links in the visa guides and planning self-check data.

Run weekly by the Link check workflow, or locally:

    python tools/check_links.py
    python tools/check_links.py --strict --workers 8

Exit status is 1 when a link is dead (HTTP 404/410). Other responses (403, 429,
5xx, timeouts) are reported as warnings so bot protection or a temporary outage
does not break the scheduled check; pass --strict to fail on warnings too.

Pure standard library; no third-party dependencies.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDES = ROOT / "visa" / "data" / "guides.json"
PLAN = ROOT / "visa" / "data" / "plan.json"
USER_AGENT = "Mozilla/5.0 (compatible; TheWorldIsFlatAgain-link-check/1.0)"


def urls_from_guides(data: dict) -> dict[str, set[str]]:
    out: dict[str, set[str]] = {}
    for guide in data.get("guides", []):
        gid = guide.get("id", "?")
        for link in guide.get("official_links", []):
            url = link.get("url")
            if isinstance(url, str) and url.startswith(("http://", "https://")):
                out.setdefault(url, set()).add(f"guide:{gid}")
        for portal in guide.get("country_portals", []):
            pid = portal.get("id", "?")
            for link in portal.get("links", []):
                url = link.get("url")
                if isinstance(url, str) and url.startswith(("http://", "https://")):
                    out.setdefault(url, set()).add(f"guide:{gid}:portal:{pid}")
        for link in guide.get("extended_links", []):
            url = link.get("source_url")
            if isinstance(url, str) and url.startswith(("http://", "https://")):
                out.setdefault(url, set()).add(f"guide:{gid}:extended:{link.get('url', '?')}")
    return out


def urls_from_plan(data: dict) -> dict[str, set[str]]:
    out: dict[str, set[str]] = {}
    for rid, region in (data.get("regions") or {}).items():
        for pathway in region.get("pathways", []):
            url = pathway.get("official_url")
            if isinstance(url, str) and url.startswith(("http://", "https://")):
                out.setdefault(url, set()).add(f"plan:{rid}:{pathway.get('id', '?')}")
        for step in (region.get("graduate_routes") or {}).get("steps", []):
            url = step.get("official_url")
            if isinstance(url, str) and url.startswith(("http://", "https://")):
                out.setdefault(url, set()).add(f"plan:{rid}:graduate:{step.get('id', '?')}")
    return out


def collect_urls(guides: dict, plan: dict) -> list[tuple[str, list[str]]]:
    merged: dict[str, set[str]] = {}
    for source in (urls_from_guides(guides), urls_from_plan(plan)):
        for url, origins in source.items():
            merged.setdefault(url, set()).update(origins)
    return [(url, sorted(origins)) for url, origins in sorted(merged.items())]


def _request(url: str, method: str, timeout: float):
    req = urllib.request.Request(url, method=method, headers={"User-Agent": USER_AGENT, "Accept": "text/html,*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.status


def probe(url: str, timeout: float) -> tuple[int | None, str, str]:
    """Return (status, method, detail). Tries HEAD, then GET when needed."""
    try:
        status = _request(url, "HEAD", timeout)
        return status, "HEAD", ""
    except urllib.error.HTTPError as exc:
        if exc.code not in (403, 405, 406, 429, 500, 501):
            return exc.code, "HEAD", str(exc)
        head_error = f"HEAD HTTP {exc.code}"
    except Exception as exc:  # noqa: BLE001 - fall back to GET and report the error
        head_error = f"HEAD {type(exc).__name__}: {exc}"
    try:
        status = _request(url, "GET", timeout)
        return status, "GET", ""
    except urllib.error.HTTPError as exc:
        return exc.code, "GET", str(exc)
    except Exception as exc:  # noqa: BLE001 - report timeout/DNS/connection issues as warnings
        return None, "GET", f"{head_error}; GET {type(exc).__name__}: {exc}"


def classify(status: int | None) -> str:
    if status is None:
        return "warn"
    if 200 <= status < 400:
        return "ok"
    if status in (404, 410):
        return "dead"
    return "warn"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--timeout", type=float, default=20.0, help="per-request timeout in seconds (default 20)")
    parser.add_argument("--workers", type=int, default=6, help="concurrent checks (default 6)")
    parser.add_argument("--strict", action="store_true", help="exit 1 on warnings as well as dead links")
    parser.add_argument("--guides", type=Path, default=GUIDES)
    parser.add_argument("--plan", type=Path, default=PLAN)
    args = parser.parse_args(argv)

    guides = load_json(args.guides)
    plan = load_json(args.plan)
    entries = collect_urls(guides, plan)
    if not entries:
        print("no official links found")
        return 1

    def one(item):
        url, origins = item
        status, method, detail = probe(url, args.timeout)
        return url, origins, status, method, detail

    with ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
        results = list(pool.map(one, entries))

    counts = {"ok": 0, "warn": 0, "dead": 0}
    for url, origins, status, method, detail in results:
        kind = classify(status)
        counts[kind] += 1
        label = {"ok": "OK", "warn": "WARN", "dead": "DEAD"}[kind]
        if kind != "ok":
            where = ", ".join(origins)
            code = status if status is not None else "ERR"
            print(f"[{label}] {code} {method} {url} ({where}){(' — ' + detail) if detail else ''}")
    print(f"checked {len(results)} links: {counts['ok']} ok, {counts['warn']} warn, {counts['dead']} dead")
    if counts["dead"] or (args.strict and counts["warn"]):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

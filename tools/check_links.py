#!/usr/bin/env python3
"""Check official links in the visa guides and planning self-check data.

Run weekly by the Link check workflow, or locally:

    python tools/check_links.py
    python tools/check_links.py --strict --workers 8
    python tools/check_links.py --json report.json --history history.json --summary summary.md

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
from datetime import datetime, timezone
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
        for group in (guide.get("invitation_letters") or {}).get("groups", []):
            for item in group.get("items", []):
                url = item.get("url")
                if isinstance(url, str) and url.startswith(("http://", "https://")):
                    out.setdefault(url, set()).add(f"guide:{gid}:invitation:{item.get('name_en', '?')}")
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


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def build_report(results, generated_at: str | None = None, strict: bool = False) -> dict:
    """Turn probe results into a JSON-serializable report."""
    items = []
    counts = {"ok": 0, "warn": 0, "dead": 0}
    for url, origins, status, method, detail in results:
        kind = classify(status)
        counts[kind] += 1
        items.append({
            "url": url,
            "origins": list(origins),
            "status": status,
            "method": method,
            "detail": detail,
            "kind": kind,
        })
    return {
        "version": 1,
        "generated_at": generated_at or utc_now(),
        "strict": bool(strict),
        "counts": {"total": len(items), **counts},
        "dead": [item for item in items if item["kind"] == "dead"],
        "warnings": [item for item in items if item["kind"] == "warn"],
        "results": items,
    }


def history_entry(report: dict, exit_code: int) -> dict:
    counts = report.get("counts", {})
    return {
        "generated_at": report.get("generated_at", ""),
        "total": counts.get("total", 0),
        "ok": counts.get("ok", 0),
        "warn": counts.get("warn", 0),
        "dead": counts.get("dead", 0),
        "dead_urls": [item.get("url", "") for item in report.get("dead", [])],
        "strict": bool(report.get("strict", False)),
        "exit_code": int(exit_code),
    }


def load_history(path: Path) -> dict:
    if not path.exists():
        return {"version": 1, "updated_at": "", "entries": []}
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {"version": 1, "updated_at": "", "entries": []}
    entries = payload.get("entries") if isinstance(payload, dict) else None
    if not isinstance(entries, list):
        entries = []
    return {
        "version": 1,
        "updated_at": str(payload.get("updated_at", "")) if isinstance(payload, dict) else "",
        "entries": [entry for entry in entries if isinstance(entry, dict)],
    }


def append_history(path: Path, entry: dict, limit: int = 26) -> dict:
    """Append a compact run entry, replacing a duplicate timestamp, then prune."""
    payload = load_history(path)
    entries = [e for e in payload["entries"] if e.get("generated_at") != entry.get("generated_at")]
    entries.append(entry)
    if limit > 0:
        entries = entries[-limit:]
    payload = {"version": 1, "updated_at": entry.get("generated_at", ""), "entries": entries}
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


def _md_cell(value) -> str:
    return str(value if value is not None else "").replace("|", "\\|").replace("\n", " ").strip()


def render_summary(report: dict, history: dict | None = None) -> str:
    """Render a GitHub-flavored Markdown job summary."""
    counts = report.get("counts", {})
    lines = [
        "## Link check summary",
        "",
        f"- Checked: **{counts.get('total', 0)}** links",
        f"- OK: **{counts.get('ok', 0)}**",
        f"- Warnings: **{counts.get('warn', 0)}**",
        f"- Dead: **{counts.get('dead', 0)}**",
        f"- Generated: `{report.get('generated_at', '')}`",
    ]
    if report.get("dead"):
        lines += ["", "### Dead links", "", "| URL | Status | Source | Detail |", "|---|---|---|---|"]
        for item in report["dead"]:
            lines.append(
                "| {url} | {status} | {origins} | {detail} |".format(
                    url=_md_cell(item.get("url")),
                    status=_md_cell(item.get("status") if item.get("status") is not None else "ERR"),
                    origins=_md_cell(", ".join(item.get("origins", []))),
                    detail=_md_cell(item.get("detail", "")),
                )
            )
    if report.get("warnings"):
        lines += ["", f"### Warnings ({len(report['warnings'])})", "", "| URL | Status | Source |", "|---|---|---|"]
        for item in report["warnings"]:
            lines.append(
                "| {url} | {status} | {origins} |".format(
                    url=_md_cell(item.get("url")),
                    status=_md_cell(item.get("status") if item.get("status") is not None else "ERR"),
                    origins=_md_cell(", ".join(item.get("origins", []))),
                )
            )
    entries = history.get("entries", []) if isinstance(history, dict) else []
    if entries:
        lines += ["", "### Recent history", "", "| Checked at | Total | OK | Warn | Dead |", "|---|---:|---:|---:|---:|"]
        for entry in entries:
            lines.append(
                "| {at} | {total} | {ok} | {warn} | {dead} |".format(
                    at=_md_cell(entry.get("generated_at", "")),
                    total=entry.get("total", 0),
                    ok=entry.get("ok", 0),
                    warn=entry.get("warn", 0),
                    dead=entry.get("dead", 0),
                )
            )
    return "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--timeout", type=float, default=20.0, help="per-request timeout in seconds (default 20)")
    parser.add_argument("--workers", type=int, default=6, help="concurrent checks (default 6)")
    parser.add_argument("--strict", action="store_true", help="exit 1 on warnings as well as dead links")
    parser.add_argument("--guides", type=Path, default=GUIDES)
    parser.add_argument("--plan", type=Path, default=PLAN)
    parser.add_argument("--json", type=Path, dest="json_path", help="write the full JSON report to this path")
    parser.add_argument("--history", type=Path, help="append a compact entry to this JSON history file")
    parser.add_argument("--history-limit", type=int, default=26, help="keep at most this many history entries (default 26)")
    parser.add_argument("--summary", type=Path, help="write a Markdown summary (for GITHUB_STEP_SUMMARY)")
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

    report = build_report(results, strict=args.strict)
    counts = {"ok": 0, "warn": 0, "dead": 0}
    for item in report["results"]:
        kind = item["kind"]
        counts[kind] += 1
        if kind != "ok":
            label = {"warn": "WARN", "dead": "DEAD"}[kind]
            code = item["status"] if item["status"] is not None else "ERR"
            detail = item["detail"]
            print(
                f"[{label}] {code} {item['method']} {item['url']} "
                f"({', '.join(item['origins'])}){(' — ' + detail) if detail else ''}"
            )
    print(f"checked {len(results)} links: {counts['ok']} ok, {counts['warn']} warn, {counts['dead']} dead")
    exit_code = 1 if counts["dead"] or (args.strict and counts["warn"]) else 0

    if args.json_path:
        args.json_path.parent.mkdir(parents=True, exist_ok=True)
        args.json_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    history_payload = None
    if args.history:
        history_payload = append_history(args.history, history_entry(report, exit_code), max(1, args.history_limit))
    if args.summary:
        args.summary.parent.mkdir(parents=True, exist_ok=True)
        args.summary.write_text(render_summary(report, history_payload), encoding="utf-8")
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())

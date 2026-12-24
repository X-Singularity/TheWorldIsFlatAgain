#!/usr/bin/env python3
"""Create, update or close the weekly dead-link GitHub issue.

Reads the JSON report from ``tools/check_links.py --json`` and keeps a single
issue titled ``Link check: dead official links`` in sync:

* dead links exist and no open issue -> create the issue;
* dead links exist and an open issue exists -> update its body;
* no dead links and an open issue exists -> update the body and close it;
* no dead links and no issue -> do nothing.

Pure standard library. Uses ``GITHUB_TOKEN`` and ``GITHUB_REPOSITORY`` (or
``--repo`` / ``--token``); pass ``--dry-run`` to print the action locally.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

ISSUE_TITLE = "Link check: dead official links"
DEFAULT_API = "https://api.github.com"


def load_report(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError("report must be a JSON object")
    return data


def issue_action(report: dict, open_issue: dict | None) -> str:
    """Decide what to do with the tracking issue."""
    has_dead = bool(report.get("dead"))
    if has_dead:
        return "update" if open_issue else "create"
    if open_issue:
        return "close"
    return "none"


def _md_cell(value) -> str:
    return str(value if value is not None else "").replace("|", "\\|").replace("\n", " ").strip()


def _run_footer(run_url: str) -> list[str]:
    lines = []
    if run_url:
        lines += ["", f"[View the workflow run]({run_url})"]
    lines += [
        "",
        "This issue is automatically updated by the weekly Link check workflow and "
        "closed when all dead links are reachable again. Do not edit the title.",
    ]
    return lines


def build_issue_body(report: dict, run_url: str = "") -> str:
    counts = report.get("counts", {})
    dead = report.get("dead") or []
    generated = report.get("generated_at", "")
    lines = [
        "<!-- link-check-issue -->",
        f"Automated link check found **{len(dead)}** dead official link(s) at `{generated}`.",
        "",
        f"Summary: **{counts.get('total', 0)}** checked · **{counts.get('ok', 0)}** OK · "
        f"**{counts.get('warn', 0)}** warnings · **{dead_count(counts, dead)}** dead.",
        "",
        "### Dead links",
        "",
        "| URL | Status | Source | Detail |",
        "|---|---|---|---|",
    ]
    for item in dead:
        status = item.get("status")
        lines.append(
            "| {url} | {status} | {origins} | {detail} |".format(
                url=_md_cell(item.get("url")),
                status=_md_cell(status if status is not None else "ERR"),
                origins=_md_cell(", ".join(item.get("origins", []))),
                detail=_md_cell(item.get("detail", "")),
            )
        )
    warnings = report.get("warnings") or []
    if warnings:
        lines += [
            "",
            f"Warnings ({len(warnings)}) are listed in the workflow summary and report artifact; "
            "they usually mean bot protection or a transient outage.",
        ]
    lines += _run_footer(run_url)
    return "\n".join(lines) + "\n"


def dead_count(counts: dict, dead: list) -> int:
    value = counts.get("dead")
    return int(value) if isinstance(value, (int, float)) else len(dead)


def build_recovered_body(report: dict, run_url: str = "") -> str:
    counts = report.get("counts", {})
    generated = report.get("generated_at", "")
    lines = [
        "<!-- link-check-issue -->",
        f"All checked official links are reachable again as of `{generated}` — no dead links were found.",
        "",
        f"Summary: **{counts.get('total', 0)}** checked · **{counts.get('ok', 0)}** OK · "
        f"**{counts.get('warn', 0)}** warnings · **0** dead.",
    ]
    lines += _run_footer(run_url)
    return "\n".join(lines) + "\n"


def build_run_url(env: dict | None = None) -> str:
    env = env if env is not None else os.environ
    server = env.get("GITHUB_SERVER_URL", "").rstrip("/")
    repo = env.get("GITHUB_REPOSITORY", "")
    run_id = env.get("GITHUB_RUN_ID", "")
    if server and repo and run_id:
        return f"{server}/{repo}/actions/runs/{run_id}"
    return ""


def api_request(
    method: str,
    path: str,
    token: str,
    payload: dict | None = None,
    api_base: str | None = None,
) -> dict | list | None:
    base = (api_base or os.environ.get("GITHUB_API_URL") or DEFAULT_API).rstrip("/")
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        base + path,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "TheWorldIsFlatAgain-link-check",
            **({"Content-Type": "application/json"} if data is not None else {}),
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            raw = response.read()
            return json.loads(raw) if raw else None
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        raise RuntimeError(f"GitHub API {method} {path} failed: HTTP {exc.code} {detail}") from exc


def find_open_issue(repo: str, token: str, api_base: str | None = None) -> dict | None:
    for page in range(1, 6):
        data = api_request(
            "GET",
            f"/repos/{repo}/issues?state=open&per_page=100&page={page}",
            token,
            api_base=api_base,
        )
        if not isinstance(data, list):
            return None
        for item in data:
            if item.get("title") == ISSUE_TITLE and "pull_request" not in item:
                return item
        if len(data) < 100:
            break
    return None


def sync_issue(
    report: dict,
    repo: str,
    token: str,
    run_url: str = "",
    api_base: str | None = None,
) -> dict:
    open_issue = find_open_issue(repo, token, api_base=api_base)
    action = issue_action(report, open_issue)
    if action == "none":
        return {"action": "none"}
    if action == "create":
        body = build_issue_body(report, run_url)
        created = api_request(
            "POST",
            f"/repos/{repo}/issues",
            token,
            {"title": ISSUE_TITLE, "body": body},
            api_base=api_base,
        )
        return {"action": "created", "number": created.get("number") if isinstance(created, dict) else None}
    number = open_issue.get("number")
    if action == "update":
        body = build_issue_body(report, run_url)
        api_request("PATCH", f"/repos/{repo}/issues/{number}", token, {"body": body}, api_base=api_base)
        return {"action": "updated", "number": number}
    body = build_recovered_body(report, run_url)
    api_request(
        "PATCH",
        f"/repos/{repo}/issues/{number}",
        token,
        {"body": body, "state": "closed", "state_reason": "completed"},
        api_base=api_base,
    )
    return {"action": "closed", "number": number}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--report", type=Path, required=True, help="JSON report from tools/check_links.py --json")
    parser.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", ""))
    parser.add_argument("--token", default=os.environ.get("GITHUB_TOKEN", ""))
    parser.add_argument("--run-url", default="")
    parser.add_argument("--dry-run", action="store_true", help="print what would happen without calling GitHub")
    args = parser.parse_args(argv)

    report = load_report(args.report)
    run_url = args.run_url or build_run_url()
    if args.dry_run:
        has_dead = bool(report.get("dead"))
        print("would create or update dead-link issue" if has_dead else "would close dead-link issue if open")
        print(build_issue_body(report, run_url) if has_dead else build_recovered_body(report, run_url))
        return 0
    if not args.repo or not args.token:
        print("link_check_issue: GITHUB_REPOSITORY and GITHUB_TOKEN are required; skipping.")
        return 0
    result = sync_issue(report, args.repo, args.token, run_url=run_url)
    print(f"link_check_issue: {result.get('action', 'none')}"
          + (f" #{result['number']}" if result.get("number") else ""))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""Smoke-check a deployed site: the landing page, every public region, and its data.

    uv run python tools/check_live.py
    uv run python tools/check_live.py --base https://example.github.io/MyFork

Pure standard library. The scheduled `live-check` workflow runs it weekly; run it
manually after a deploy to catch a broken or missing region.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request

PUBLIC = ["us", "ca", "uk", "eu", "eur", "au", "nz", "pac", "jp", "kr", "china", "me", "sea", "lac", "rus", "sas", "afr", "cas", "mng"]


def fetch(base: str, path: str, timeout: float, problems: list[str]) -> tuple[int | None, bytes]:
    url = base.rstrip("/") + path
    req = urllib.request.Request(url, headers={"User-Agent": "theworldisflatagain-live-check"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            return response.status, response.read()
    except urllib.error.HTTPError as exc:
        return exc.code, b""
    except Exception as exc:  # noqa: BLE001 - report and keep checking the rest
        problems.append(f"{path}: {exc}")
        return None, b""


def check(base: str, timeout: float) -> list[str]:
    problems: list[str] = []

    status, body = fetch(base, "/", timeout, problems)
    if status != 200:
        problems.append(f"/: HTTP {status}")
    else:
        landing = body.decode("utf-8", "replace")
        for rid in PUBLIC:
            if f'href="./{rid}/"' not in landing:
                problems.append(f"/: missing region link {rid}")
        if 'href="./world/"' not in landing:
            problems.append("/: missing world overview link")
        if 'href="./visa/"' not in landing:
            problems.append("/: missing visa guides link")
        if 'href="./yqbao/"' not in landing:
            problems.append("/: missing Yiqianbao app link")
        if 'href="./china/official/"' not in landing:
            problems.append("/: missing China official-basemap link")

    for rid in PUBLIC:
        status, _ = fetch(base, f"/{rid}/", timeout, problems)
        if status != 200:
            problems.append(f"/{rid}/: HTTP {status}")

        status, body = fetch(base, f"/{rid}/data/world.json", timeout, problems)
        if status != 200:
            problems.append(f"/{rid}/data/world.json: HTTP {status}")
            continue
        try:
            world = json.loads(body)
        except ValueError as exc:
            problems.append(f"/{rid}/data/world.json: invalid JSON ({exc})")
            continue

        owner, water = world.get("owner"), world.get("water")
        if not owner or not water or len(owner) != len(water):
            problems.append(f"/{rid}/data/world.json: bad owner/water arrays")
            continue
        owned = [water[i] for i, o in enumerate(owner) if o >= 0]
        if owned:
            land = sum(1 for w in owned if w == 0) / len(owned)
            if land <= 0.5:
                problems.append(f"/{rid}: only {land:.0%} of owned hexes are land")

    status, _ = fetch(base, "/world/", timeout, problems)
    if status != 200:
        problems.append(f"/world/: HTTP {status}")

    status, body = fetch(base, "/world/data/world.json", timeout, problems)
    if status != 200:
        problems.append(f"/world/data/world.json: HTTP {status}")
    else:
        try:
            world = json.loads(body)
        except ValueError as exc:
            problems.append(f"/world/data/world.json: invalid JSON ({exc})")
        else:
            ids = {region.get("id") for region in world.get("regions", [])}
            missing = [rid for rid in PUBLIC if rid not in ids]
            if missing:
                problems.append(f"/world/data/world.json: missing regions {', '.join(missing)}")
            if len(world.get("countries", [])) < 150:
                problems.append("/world/data/world.json: too few countries")

    status, _ = fetch(base, "/visa/", timeout, problems)
    if status != 200:
        problems.append(f"/visa/: HTTP {status}")

    status, body = fetch(base, "/visa/data/guides.json", timeout, problems)
    if status != 200:
        problems.append(f"/visa/data/guides.json: HTTP {status}")
    else:
        try:
            guides = json.loads(body)
        except ValueError as exc:
            problems.append(f"/visa/data/guides.json: invalid JSON ({exc})")
        else:
            if len(guides.get("guides", [])) < 3:
                problems.append("/visa/data/guides.json: too few guides")
            for guide in guides.get("guides", []):
                if not guide.get("official_links"):
                    problems.append(f"/visa/data/guides.json: {guide.get('id')} has no official links")

    status, _ = fetch(base, "/visa/plan.html", timeout, problems)
    if status != 200:
        problems.append(f"/visa/plan.html: HTTP {status}")

    status, _ = fetch(base, "/visa/form.html", timeout, problems)
    if status != 200:
        problems.append(f"/visa/form.html: HTTP {status}")

    status, _ = fetch(base, "/visa/scan.html", timeout, problems)
    if status != 200:
        problems.append(f"/visa/scan.html: HTTP {status}")

    status, _ = fetch(base, "/visa/interview.html", timeout, problems)
    if status != 200:
        problems.append(f"/visa/interview.html: HTTP {status}")

    status, _ = fetch(base, "/visa/letters.html", timeout, problems)
    if status != 200:
        problems.append(f"/visa/letters.html: HTTP {status}")

    status, _ = fetch(base, "/visa/prepare.html", timeout, problems)
    if status != 200:
        problems.append(f"/visa/prepare.html: HTTP {status}")

    status, _ = fetch(base, "/visa/status.html", timeout, problems)
    if status != 200:
        problems.append(f"/visa/status.html: HTTP {status}")

    status, _ = fetch(base, "/visa/local-backup.js", timeout, problems)
    if status != 200:
        problems.append(f"/visa/local-backup.js: HTTP {status}")

    status, _ = fetch(base, "/visa/timeline-ics.js", timeout, problems)
    if status != 200:
        problems.append(f"/visa/timeline-ics.js: HTTP {status}")

    status, body = fetch(base, "/visa/data/plan.json", timeout, problems)
    if status != 200:
        problems.append(f"/visa/data/plan.json: HTTP {status}")
    else:
        try:
            plan = json.loads(body)
        except ValueError as exc:
            problems.append(f"/visa/data/plan.json: invalid JSON ({exc})")
        else:
            if len(plan.get("regions", {})) < 3:
                problems.append("/visa/data/plan.json: too few regions")

    status, body = fetch(base, "/yqbao/", timeout, problems)
    if status != 200:
        problems.append(f"/yqbao/: HTTP {status}")
    else:
        app_page = body.decode("utf-8", "replace")
        if 'href="manifest.webmanifest"' not in app_page:
            problems.append("/yqbao/: missing manifest link")
        if 'src="app.js"' not in app_page:
            problems.append("/yqbao/: missing app.js script")

    status, body = fetch(base, "/yqbao/manifest.webmanifest", timeout, problems)
    if status != 200:
        problems.append(f"/yqbao/manifest.webmanifest: HTTP {status}")
    else:
        try:
            manifest = json.loads(body)
        except ValueError as exc:
            problems.append(f"/yqbao/manifest.webmanifest: invalid JSON ({exc})")
        else:
            if manifest.get("display") != "standalone":
                problems.append("/yqbao/manifest.webmanifest: display is not standalone")
            if not manifest.get("icons"):
                problems.append("/yqbao/manifest.webmanifest: no icons")

    status, _ = fetch(base, "/yqbao/sw.js", timeout, problems)
    if status != 200:
        problems.append(f"/yqbao/sw.js: HTTP {status}")

    status, body = fetch(base, "/china/official/", timeout, problems)
    if status != 200:
        problems.append(f"/china/official/: HTTP {status}")
    elif "天地图" not in body.decode("utf-8", "replace"):
        problems.append("/china/official/: missing Tianditu attribution")

    status, _ = fetch(base, "/china/official/config.js", timeout, problems)
    if status != 200:
        problems.append(f"/china/official/config.js: HTTP {status}")

    # Guard against the state-order/name misalignment that shipped in v0.3.0.
    state_spots = {
        "au": ("AUS", "New South Wales", "新南威尔士州"),
        "ca": ("CAN", "Ontario", "安大略省"),
        "lac": ("BOL", "La Paz", "拉巴斯省"),
        "me": ("IRN", "Tehran", "德黑兰省"),
    }
    for rid, (country, name_en, name_zh) in state_spots.items():
        status, body = fetch(base, f"/{rid}/data/states.json", timeout, problems)
        if status != 200:
            problems.append(f"/{rid}/data/states.json: HTTP {status}")
            continue
        try:
            states = json.loads(body)
        except ValueError as exc:
            problems.append(f"/{rid}/data/states.json: invalid JSON ({exc})")
            continue
        matches = [
            state for state in states
            if state.get("country") == country and state.get("name_en") == name_en
        ]
        if not matches:
            problems.append(f"/{rid}/data/states.json: missing {country}/{name_en}")
        elif matches[0].get("name_zh") != name_zh:
            problems.append(
                f"/{rid}/data/states.json: {name_en} → {matches[0].get('name_zh')} "
                f"(expected {name_zh})"
            )
        if any(not state.get("name_zh") for state in states):
            problems.append(f"/{rid}/data/states.json: empty name_zh")

    return problems


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--base", default="https://x-singularity.github.io/TheWorldIsFlatAgain")
    ap.add_argument("--timeout", type=float, default=20.0)
    args = ap.parse_args(argv[1:])

    problems = check(args.base, args.timeout)
    if problems:
        print("\n".join(problems))
        return 1
    print(
        f"ok: landing + {len(PUBLIC)} public regions + world overview "
        f"+ visa guides + Yiqianbao PWA + China official basemap ({args.base})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))

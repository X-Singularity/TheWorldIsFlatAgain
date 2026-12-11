#!/usr/bin/env python3
"""Apply the Simplified-Chinese first-level names in zh.json to each region.

Run after rebuilding a region (the builders regenerate the English names):

    uv run python regions/_locale/apply_zh.py

The names come from the chinaciv prototype's locale mapping: English Wikipedia
articles plus Wikidata zh-hans/zh labels, simplified with zhconv and corrected
by hand. See README.md here and the repository NOTICE.md.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
REGIONS = ROOT / "regions"
ZH = json.loads((HERE / "zh.json").read_text(encoding="utf-8"))
MAPS = ["eu", "uk", "jpkr", "sea", "na", "anz", "me", "lac", "rus", "sas", "afr", "cas"]
MOJIBAKE = re.compile(r"Ã|Â|â€")


def repair(value: str) -> str:
    if not value or not MOJIBAKE.search(value):
        return value
    try:
        fixed = value.encode("latin-1").decode("utf-8")
        return fixed if fixed != value else value
    except Exception:
        return value


def write(path: Path, value) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main() -> int:
    missing: list[str] = []
    for rid in MAPS:
        data = REGIONS / rid / "web" / "data"
        states_path = data / "states.json"
        if not states_path.exists():
            missing.append(rid)
            continue

        states = json.loads(states_path.read_text(encoding="utf-8"))
        names = ZH.get(rid) or []
        if len(names) != len(states):
            print(f"SKIP {rid}: zh={len(names)} states={len(states)}")
            continue

        by_abbr: dict[str, str] = {}
        changed = 0
        for index, state in enumerate(states):
            name = names[index] if names[index] else repair(state["name"])
            if name != state["name"]:
                state["name"] = name
                changed += 1
            by_abbr[state["abbr"]] = state["name"]
        write(states_path, states)

        world_path = data / "world.json"
        if world_path.exists():
            world = json.loads(world_path.read_text(encoding="utf-8"))
            world_states = world.get("states") or []
            if len(world_states) == len(states):
                for index, state in enumerate(world_states):
                    state["name"] = states[index]["name"]
                world["states"] = world_states
                write(world_path, world)

        cities_path = data / "cities.json"
        cities = 0
        if cities_path.exists():
            rows = json.loads(cities_path.read_text(encoding="utf-8"))
            cities = len(rows)
            for city in rows:
                region = by_abbr.get(city.get("state"))
                if region and " · " in city.get("full", ""):
                    city["full"] = f"{city['full'].split(' · ', 1)[0]} · {region}"
            write(cities_path, rows)

        print(f"{rid:5} states {len(states)} renamed {changed} cities {cities}")

    if missing:
        print("no data for: " + ", ".join(missing))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

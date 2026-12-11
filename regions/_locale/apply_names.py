#!/usr/bin/env python3
"""Add bilingual (zh/en) names to every regional dataset after a rebuild.

    uv run python regions/_locale/apply_names.py

The builders write English/local names. This script reads the mappings in
`zh.json` (first-level regions) and `cities_zh.json` (GeoNames cities), keeps the
English name, and writes:

  * states:  name (zh, default), name_zh, name_en
  * cities:  name (zh), name_zh, name_en, full (zh), full_zh, full_en
  * lenses:  name (zh), name_zh, name_en, description_en
  * groups:  name (zh), name_zh, name_en

The English city names come from the raw GeoNames CSVs in `data/raw/cities_*.csv`
(same files the builders read). The browser picks name_en when `?lang=en`.
"""

from __future__ import annotations

import csv
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
REGIONS = ROOT / "regions"
RAW = ROOT / "data" / "raw"
ZH = json.loads((HERE / "zh.json").read_text(encoding="utf-8"))
CITY_ZH = json.loads((HERE / "cities_zh.json").read_text(encoding="utf-8"))
MAPS = ["eu", "uk", "jpkr", "sea", "na", "anz", "me", "lac", "rus", "sas", "afr", "cas"]
MOJIBAKE = re.compile(r"Ã|Â|â€")

GROUPS_EN = {"people": "People", "prosperity": "Economy", "land": "Land"}
LENSES_EN = {
    "elev": ("Elevation", "Mean ETOPO1 elevation sampled inside each hex (about 5 km)."),
    "gdp": ("GDP", "Regional GDP for the hex's first-level region."),
    "gdp_pc": ("GDP per capita", "Regional GDP divided by population."),
    "density": ("Population density", "People per km² from the coarse H3 population grid."),
    "pop": ("Population", "Estimated population in each hex."),
    "urban": ("Built-up share", "Share of the hex sampled as urban / built-up land."),
}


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


def geonames() -> dict[str, str]:
    """geonameid -> English/local name from the raw city CSVs."""
    names: dict[str, str] = {}
    for path in sorted(RAW.glob("cities_*.csv")):
        try:
            with path.open(encoding="utf-8", newline="") as fh:
                for row in csv.DictReader(fh):
                    gid = row.get("geonameid") or row.get("id")
                    name = row.get("name")
                    if gid and name:
                        names[str(gid)] = name
        except Exception as exc:  # noqa: BLE001 - keep scanning the other files
            print(f"skip {path.name}: {exc}")
    return names


def main() -> int:
    geo = geonames()
    print(f"geonames: {len(geo)} city names")
    for rid in MAPS:
        data = REGIONS / rid / "web" / "data"
        states_path = data / "states.json"
        if not states_path.exists():
            continue
        states = json.loads(states_path.read_text(encoding="utf-8"))
        zh_names = ZH.get(rid) or []
        if len(zh_names) != len(states):
            print(f"SKIP {rid}: zh={len(zh_names)} states={len(states)}")
            continue

        by_abbr: dict[str, dict] = {}
        for index, state in enumerate(states):
            en = state.get("name", "")
            zh = zh_names[index] if zh_names[index] else repair(en)
            state["name_en"] = en
            state["name_zh"] = zh
            state["name"] = zh
            by_abbr[state["abbr"]] = state
        write(states_path, states)

        world_path = data / "world.json"
        if world_path.exists():
            world = json.loads(world_path.read_text(encoding="utf-8"))
            world_states = world.get("states") or []
            if len(world_states) == len(states):
                for index, state in enumerate(world_states):
                    state["name_en"] = states[index]["name_en"]
                    state["name_zh"] = states[index]["name_zh"]
                    state["name"] = states[index]["name"]
                world["states"] = world_states
                write(world_path, world)

        cities_path = data / "cities.json"
        cities = 0
        if cities_path.exists():
            rows = json.loads(cities_path.read_text(encoding="utf-8"))
            cities = len(rows)
            for city in rows:
                gid = str(city.get("id", "")).rsplit("-", 1)[-1]
                zh = CITY_ZH.get(gid) or city.get("name") or ""
                en = geo.get(gid) or (city.get("name") if str(city.get("name", "")).isascii() else zh)
                city["name_en"] = en
                city["name_zh"] = zh
                city["name"] = zh
                state = by_abbr.get(city.get("state"))
                has_region = " · " in (city.get("full") or "")
                if state and has_region:
                    city["full_en"] = f"{en} · {state['name_en']}"
                    city["full_zh"] = f"{zh} · {state['name_zh']}"
                    city["full"] = city["full_zh"]
                else:
                    city["full_en"] = en
                    city["full_zh"] = zh
                    city["full"] = zh
            write(cities_path, rows)

        lenses_path = data / "lenses.json"
        if lenses_path.exists():
            lenses = json.loads(lenses_path.read_text(encoding="utf-8"))
            for group in lenses.get("groups", []):
                group["name_en"] = GROUPS_EN.get(group.get("id"), group.get("name", ""))
                group["name_zh"] = group.get("name", "")
            for lens in lenses.get("lenses", []):
                if lens.get("id") in LENSES_EN:
                    en, description = LENSES_EN[lens["id"]]
                    lens["name_en"] = en
                    lens["description_en"] = description
                else:
                    lens["name_en"] = lens.get("name", "")
                lens["name_zh"] = lens.get("name", "")
                lens["name"] = lens["name_zh"]
            write(lenses_path, lenses)

        print(f"{rid:5} states {len(states)} cities {cities}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

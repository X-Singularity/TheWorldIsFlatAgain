#!/usr/bin/env python3
"""Apply the Wikidata Chinese city names in cities_zh.json to each region.

Run after rebuilding a region (the builders write the local names again):

    uv run python regions/_locale/apply_city_zh.py

`cities_zh.json` maps GeoNames ids to Simplified-Chinese names, covering
about 99% of cities; the rest keep their local/English name. Run
`apply_zh.py` first, so the region suffix in `full` is already Chinese.
"""

from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
REGIONS = ROOT / "regions"
ZH = json.loads((HERE / "cities_zh.json").read_text(encoding="utf-8"))
MAPS = ["eu", "uk", "jpkr", "sea", "na", "anz", "me", "lac", "rus", "sas", "afr", "cas"]


def main() -> int:
    for rid in MAPS:
        path = REGIONS / rid / "web" / "data" / "cities.json"
        if not path.exists():
            continue
        cities = json.loads(path.read_text(encoding="utf-8"))
        changed = 0
        for city in cities:
            geonameid = str(city.get("id", "")).rsplit("-", 1)[-1]
            name = ZH.get(geonameid)
            if not name or city.get("name") == name:
                continue
            city["name"] = name
            full = city.get("full") or ""
            city["full"] = f"{name} · {full.split(' · ', 1)[1]}" if " · " in full else name
            changed += 1
        path.write_text(
            json.dumps(cities, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        print(f"{rid:5} cities {len(cities)} renamed {changed}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

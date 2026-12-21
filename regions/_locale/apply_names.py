#!/usr/bin/env python3
"""Add bilingual (zh/en) names and English long descriptions to every regional dataset.

    uv run python regions/_locale/apply_names.py

Run after a rebuild and any time the mappings change. It is idempotent: existing
`*_en`/`*_zh` fields are kept, so it can also add new translations to data that is
already bilingual.

The builders write English/local names. For first-level regions this script reads
the Chinese names in `zh.json`; for cities it reads the English names from the raw
GeoNames CSVs in `data/raw/cities_*.csv` and the Chinese names from
`cities_zh.json`. It writes:

  * states:  name (zh, default), name_zh, name_en
  * cities:  name (zh), name_zh, name_en, full (zh), full_zh, full_en
  * lenses:  name (zh), name_zh, name_en, description_en
  * groups:  name (zh), name_zh, name_en
  * nation:  vintage_en, gdp_vintage_en, yields[].label_en/description_en
  * sources: description_en, used_for_en

The browser picks the English fields when `?lang=en`.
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
MAPS = ["eu", "eur", "uk", "sea", "ca", "au", "nz", "pac", "jp", "kr", "me", "lac", "rus", "sas", "afr", "cas", "mng"]
MOJIBAKE = re.compile(r"Ã|Â|â€")
CJK = re.compile(r"[一-鿿]")

GROUPS_EN = {"people": "People", "prosperity": "Economy", "land": "Land"}
LENSES_EN = {
    "elev": ("Elevation", "Mean ETOPO1 elevation sampled inside each hex (about 5 km)."),
    "gdp": ("GDP", "Regional GDP for the hex's first-level region."),
    "gdp_pc": ("GDP per capita", "Regional GDP divided by population."),
    "density": ("Population density", "People per km² from the coarse H3 population grid."),
    "pop": ("Population", "Estimated population in each hex."),
    "urban": ("Built-up share", "Share of the hex sampled as urban / built-up land."),
}

VINTAGE_EN = {
    "国家 2019（Natural Earth）；人口 2019": "Country data 2019 (Natural Earth); population 2019",
    "国家 2024（World Bank / IMF）": "Country data 2024 (World Bank / IMF)",
    "日本 2024（World Bank / IMF）": "Japan 2024 (World Bank/IMF)",
    "韩国 2024（World Bank / IMF）": "South Korea 2024 (World Bank/IMF)",
    "日本/韩国 2024（World Bank / IMF）；朝鲜人口与 GDP 为外部估算": (
        "Japan/South Korea 2024 (World Bank/IMF); North Korea population and GDP are external estimates"
    ),
}
GDP_VINTAGE_EN = {
    "2019 年名义 GDP": "2019 nominal GDP",
    "2024 年名义 GDP": "2024 nominal GDP",
    "日本 2024 年名义 GDP": "Japan 2024 nominal GDP",
    "韩国 2024 年名义 GDP": "South Korea 2024 nominal GDP",
    "日本/韩国 2024 年名义 GDP；朝鲜 2023 年估算（非官方）": (
        "Japan/South Korea 2024 nominal GDP; North Korea 2023 estimate (not official)"
    ),
}
YIELD_DESC_EN = {
    "uk": "United Kingdom nominal GDP, 2024 (USD, World Bank/IMF).",
    "me": "Middle East: total GDP of 17 countries (2019, Natural Earth).",
    "sea": "Southeast Asia: total GDP of 11 countries (2019, Natural Earth).",
    "ca": "Canada nominal GDP, 2019 (Natural Earth).",
    "au": "Australia nominal GDP, 2019 (Natural Earth).",
    "nz": "New Zealand nominal GDP, 2019 (Natural Earth).",
    "pac": "Pacific Islands nominal GDP, 2019 (Natural Earth).",
    "jp": "Japan nominal GDP, 2024 (USD, World Bank/IMF).",
    "kr": "South Korea nominal GDP, 2024 (USD, World Bank/IMF).",
    "eu": "Schengen Area nominal GDP, 2019 (Natural Earth).",
    "eur": "Other Europe nominal GDP, 2019 (Natural Earth).",
    "lac": "Latin America and the Caribbean: total GDP of 33 countries (2019, Natural Earth).",
    "rus": "Russia, Belarus and Ukraine: total GDP (2019, Natural Earth).",
    "sas": "South Asia: total GDP of 8 countries (2019, Natural Earth).",
    "afr": "Africa: total GDP of 54 countries (2019, Natural Earth; five island states added separately).",
    "cas": "Central Asia: total GDP of 5 countries (2019, Natural Earth).",
    "mng": "Mongolia: nominal GDP, 2019 (Natural Earth).",
}
SOURCES_EN = {
    "country_stats": "National population and GDP from public statistics, apportioned to first-level regions.",
    "esa_cci_lc": "Forest, farmland, grass and urban land cover from ESA CCI, downsampled to about 2 km.",
    "etopo": "ETOPO1 elevation samples at about 5 km, used for terrain relief.",
    "geoboundaries": "Administrative boundaries for the map's first-level regions.",
    "geonames": "City locations and populations from GeoNames cities15000; the map shows the largest cities and regional capitals.",
    "kontur_pop": "Population from the Kontur 22 km H3 grid, used for population estimates and outlier checks.",
    "natural_earth": "Country boundaries, neighbouring land, lakes and major rivers.",
    "ourairports": "Large and medium airports from OurAirports.",
    "worldpop": "1 km WorldPop population rasters, summed by first-level region and hex.",
    "wri_gppd": "Power plants and capacity from the WRI Global Power Plant Database; only sites above the threshold are drawn.",
    "datav": "Prefecture outlines and centres from Aliyun DataV (local prototype only).",
}
USED_FOR_EN = {
    "一级行政区边界": "First-level boundaries",
    "人口": "Population",
    "人口密度": "Population density",
    "六边形人口": "Hex population",
    "国家 GDP": "National GDP",
    "国家边界": "Country boundaries",
    "土地覆盖": "Land cover",
    "地区 GDP": "Regional GDP",
    "地区人口": "Regional population",
    "地区归属": "Region attribution",
    "地形起伏": "Terrain relief",
    "城市": "Cities",
    "州/县归属": "State/county attribution",
    "机场": "Airports",
    "水陆边界": "Land/water boundaries",
    "河流": "Rivers",
    "海拔": "Elevation",
    "湖泊": "Lakes",
    "省级 GDP": "Province GDP",
    "离群检测基线": "Outlier-check baseline",
    "能源资源": "Energy resources",
    "行政区边界": "Administrative boundaries",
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
            en = state.get("name_en") or state.get("name", "")
            zh = zh_names[index] if zh_names[index] else (state.get("name_zh") or repair(en))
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
                zh = city.get("name_zh") or CITY_ZH.get(gid) or city.get("name") or ""
                en = city.get("name_en") or geo.get(gid) or (city.get("name") if str(city.get("name", "")).isascii() else zh)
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
                zh = group.get("name_zh") or group.get("name", "")
                group["name_zh"] = zh
                group["name_en"] = group.get("name_en") or GROUPS_EN.get(group.get("id"), zh)
                group["name"] = zh
            for lens in lenses.get("lenses", []):
                zh = lens.get("name_zh") or lens.get("name", "")
                if lens.get("id") in LENSES_EN:
                    en, description = LENSES_EN[lens["id"]]
                    lens["name_en"] = en
                    lens["description_en"] = lens.get("description_en") or description
                else:
                    lens["name_en"] = lens.get("name_en") or zh
                lens["name_zh"] = zh
                lens["name"] = zh
            write(lenses_path, lenses)

        nation_path = data / "nation.json"
        if nation_path.exists():
            nation = json.loads(nation_path.read_text(encoding="utf-8"))
            vintage = nation.get("vintage", "")
            current = nation.get("vintage_en")
            nation["vintage_en"] = VINTAGE_EN.get(vintage) or (
                current if current and not CJK.search(current) else vintage
            )
            gdp_vintage = nation.get("gdp_vintage", "")
            current = nation.get("gdp_vintage_en")
            nation["gdp_vintage_en"] = GDP_VINTAGE_EN.get(gdp_vintage) or (
                current if current and not CJK.search(current) else gdp_vintage
            )
            for item in nation.get("yields", []):
                item["label_en"] = item.get("label_en") or item.get("label", "")
                current = item.get("description_en")
                item["description_en"] = YIELD_DESC_EN.get(rid) or (
                    current if current and not CJK.search(current) else item.get("description", "")
                )
            write(nation_path, nation)

        sources_path = data / "sources.json"
        if sources_path.exists():
            sources = json.loads(sources_path.read_text(encoding="utf-8"))
            for source in sources:
                mapped = SOURCES_EN.get(source.get("id"))
                current = source.get("description_en")
                source["description_en"] = mapped or (
                    current if current and not CJK.search(current) else source.get("description", "")
                )
                used = source.get("used_for") or []
                existing = source.get("used_for_en")
                if not existing or any(CJK.search(value) for value in existing):
                    source["used_for_en"] = [USED_FOR_EN.get(value, value) for value in used]
            write(sources_path, sources)

        print(f"{rid:5} states {len(states)} cities {cities}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

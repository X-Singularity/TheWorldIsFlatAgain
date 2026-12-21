#!/usr/bin/env python3
"""Build the visa-region sites by subsetting the existing regional datasets.

The visa layout splits several former regional builds (North America, ANZ, Japan/
Korea, Europe, China) without re-fetching geometry or re-sampling rasters:

  ca    <- na      Canada
  au    <- anz     Australia
  nz    <- anz     New Zealand
  pac   <- anz     Pacific islands (Fiji, New Caledonia, PNG, Solomon Islands, Vanuatu)
  jp    <- jpkr    Japan
  kr    <- jpkr    South Korea
  eu    <- eu      Schengen Area (29 countries in the build)
  eur   <- eu      Other Europe (non-Schengen countries without their own site)
  china <- china   Mainland China (removes Taiwan, Hong Kong and Macao)

Taiwan/Hong Kong/Macao are represented by a paused region manifest (`hkmotw`)
and are not deployed. The world map points TWN at that paused region.

Usage:
    python3 tools/split_region.py [target ...]
"""
from __future__ import annotations

import copy
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGIONS = ROOT / "regions"

SCHENGEN = {
    "AUT", "BEL", "BGR", "HRV", "CZE", "DNK", "EST", "FIN", "FRA", "DEU",
    "GRC", "HUN", "ISL", "ITA", "LVA", "LTU", "LUX", "MLT", "NLD", "NOR",
    "POL", "PRT", "ROU", "SVK", "SVN", "ESP", "SWE", "CHE", "LIE",
}
OTHER_EUROPE = {"ALB", "BIH", "CYP", "IRL", "KOS", "MDA", "MNE", "MKD", "SRB"}

SPECS = {
    "ca": {
        "source": "na",
        "countries": {"CAN"},
        "title": "Canada",
        "native": "Canada",
        "title_zh": "加拿大",
        "world_title": "Canada visa",
        "world_title_zh": "加拿大签证",
        "description": "Canada (Canadian visa region) as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "Canada — TheWorldIsFlatAgain",
        "yield_description": "加拿大 2019 年名义 GDP（Natural Earth）。",
        "yield_description_en": "Canada nominal GDP, 2019 (Natural Earth).",
    },
    "au": {
        "source": "anz",
        "countries": {"AUS"},
        "title": "Australia",
        "native": "Australia",
        "title_zh": "澳大利亚",
        "world_title": "Australia visa",
        "world_title_zh": "澳大利亚签证",
        "description": "Australia (Australian visa region) as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "Australia — TheWorldIsFlatAgain",
        "yield_description": "澳大利亚 2019 年名义 GDP（Natural Earth）。",
        "yield_description_en": "Australia nominal GDP, 2019 (Natural Earth).",
    },
    "nz": {
        "source": "anz",
        "countries": {"NZL"},
        "title": "New Zealand",
        "native": "New Zealand",
        "title_zh": "新西兰",
        "world_title": "New Zealand visa",
        "world_title_zh": "新西兰签证",
        "description": "New Zealand (New Zealand visa region) as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "New Zealand — TheWorldIsFlatAgain",
        "yield_description": "新西兰 2019 年名义 GDP（Natural Earth）。",
        "yield_description_en": "New Zealand nominal GDP, 2019 (Natural Earth).",
    },
    "pac": {
        "source": "anz",
        "countries": {"FJI", "NCL", "PNG", "SLB", "VUT"},
        "title": "Pacific Islands",
        "native": "Pacific Islands",
        "title_zh": "太平洋岛国",
        "description": "The Pacific island countries as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "Pacific Islands — TheWorldIsFlatAgain",
        "yield_description": "太平洋岛国 2019 年名义 GDP（Natural Earth）。",
        "yield_description_en": "Pacific Islands nominal GDP, 2019 (Natural Earth).",
    },
    "jp": {
        "source": "jpkr",
        "countries": {"JPN"},
        "title": "Japan",
        "native": "Japan",
        "title_zh": "日本",
        "world_title": "Japan visa",
        "world_title_zh": "日本签证",
        "description": "Japan (Japanese visa region) as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "Japan — TheWorldIsFlatAgain",
        "vintage": "日本 2024（World Bank / IMF）",
        "vintage_en": "Japan 2024 (World Bank/IMF)",
        "gdp_vintage": "日本 2024 年名义 GDP",
        "gdp_vintage_en": "Japan 2024 nominal GDP",
        "yield_description": "日本 2024 年名义 GDP（World Bank/IMF）。",
        "yield_description_en": "Japan nominal GDP, 2024 (USD, World Bank/IMF).",
    },
    "kr": {
        "source": "jpkr",
        "countries": {"KOR"},
        "title": "South Korea",
        "native": "South Korea",
        "title_zh": "韩国",
        "world_title": "South Korea visa",
        "world_title_zh": "韩国签证",
        "description": "South Korea (Korean visa region) as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "South Korea — TheWorldIsFlatAgain",
        "vintage": "韩国 2024（World Bank / IMF）",
        "vintage_en": "South Korea 2024 (World Bank/IMF)",
        "gdp_vintage": "韩国 2024 年名义 GDP",
        "gdp_vintage_en": "South Korea 2024 nominal GDP",
        "yield_description": "韩国 2024 年名义 GDP（World Bank/IMF）。",
        "yield_description_en": "South Korea nominal GDP, 2024 (USD, World Bank/IMF).",
    },
    "eu": {
        "source": "eu",
        "countries": SCHENGEN,
        "title": "Schengen Area",
        "native": "Schengen Area",
        "title_zh": "欧盟申根签",
        "world_title": "EU Schengen visa",
        "world_title_zh": "欧盟申根签",
        "description": "The Schengen Area (29 countries) as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "Schengen Area — TheWorldIsFlatAgain",
        "yield_description": "欧盟申根区 2019 年名义 GDP（Natural Earth）。",
        "yield_description_en": "Schengen Area nominal GDP, 2019 (Natural Earth).",
    },
    "eur": {
        "source": "eu",
        "countries": OTHER_EUROPE,
        "title": "Other Europe",
        "native": "Other Europe",
        "title_zh": "欧洲其他",
        "description": "Other European countries (non-Schengen) as a 4X map: terrain, cities, resources and lenses from public data.",
        "site_title": "Other Europe — TheWorldIsFlatAgain",
        "yield_description": "欧洲其他国家 2019 年名义 GDP（Natural Earth）。",
        "yield_description_en": "Other Europe nominal GDP, 2019 (Natural Earth).",
    },
    "china": {
        "source": "china",
        "exclude_fips": {"TW", "HK", "MO"},
        "title": "China",
        "native": "中国",
        "title_zh": "中国",
        "description": "Mainland China as a 4X map: provinces, terrain, cities and lenses from public data.",
        "site_title": "China — TheWorldIsFlatAgain",
    },
}


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def country_for(source: str, state: dict, eu_map: dict) -> str | None:
    if state.get("country"):
        return state["country"]
    fips = state.get("fips") or state.get("abbr") or ""
    if source == "jpkr":
        if fips.startswith("JP-"):
            return "JPN"
        if fips.startswith("KR-"):
            return "KOR"
        if fips.startswith("KP"):
            return "PRK"
    if source == "china":
        return {"TW": "TWN", "HK": "HKG", "MO": "MAC"}.get(fips, "CHN")
    if source == "eu":
        return eu_map.get(fips)
    return None


def metric(states: list[dict], key: str):
    if key == "gold":
        return lambda s: (s.get("yields") or {}).get("gold") or s.get("gdp")
    if key == "population":
        return lambda s: s.get("population")
    return lambda s: s.get(key)


def recompute_state_ranks(states: list[dict]) -> None:
    keys = sorted({k for s in states for k in (s.get("ranks") or {})})
    for s in states:
        s["ranks"] = {k: None for k in keys}
    for key in keys:
        getter = metric(states, key)
        rows = [(i, getter(s)) for i, s in enumerate(states)]
        rows = [(i, v) for i, v in rows if isinstance(v, (int, float))]
        rows.sort(key=lambda t: t[1], reverse=True)
        for rank, (i, _) in enumerate(rows, 1):
            states[i]["ranks"][key] = rank


def city_metric(key: str):
    if key == "population":
        return lambda c: c.get("population")
    if key == "gdp":
        return lambda c: c.get("gdp")
    if key == "gdp_per_capita":
        return lambda c: (
            c.get("gdp") / c.get("population")
            if isinstance(c.get("gdp"), (int, float)) and c.get("population")
            else None
        )
    if key == "population_per_capita":
        return lambda c: c.get("population_per_capita")
    return lambda c: c.get(key)


def recompute_city_ranks(cities: list[dict]) -> None:
    if not cities or not any("ranks" in c for c in cities):
        return
    keys = sorted({k for c in cities for k in (c.get("ranks") or {})})
    for c in cities:
        c["ranks"] = {k: None for k in keys}
    for key in keys:
        getter = city_metric(key)
        rows = [(i, getter(c)) for i, c in enumerate(cities)]
        rows = [(i, v) for i, v in rows if isinstance(v, (int, float))]
        rows.sort(key=lambda t: t[1], reverse=True)
        for rank, (i, _) in enumerate(rows, 1):
            cities[i]["ranks"][key] = rank
    ids = {c.get("id") for c in cities}
    for c in cities:
        if isinstance(c.get("peers"), list):
            c["peers"] = [p for p in c["peers"] if p in ids]


def genericize_sources(sources: list[dict], title_zh: str, title_en: str) -> list[dict]:
    out = copy.deepcopy(sources)
    for s in out:
        sid = s.get("id")
        zh = en = None
        if sid == "natural_earth":
            zh = f"{title_zh}边界、邻国陆地、湖泊与河流。"
            en = f"{title_en}: boundaries, neighbouring land, lakes and rivers."
        elif sid == "geoboundaries":
            zh = f"{title_zh}一级行政区边界。"
            en = f"Administrative boundaries for {title_en}."
        elif sid == "etopo":
            zh = f"{title_zh}范围约 5 km 采样，用于地形起伏。"
            en = f"About 5 km sampling over {title_en} for relief."
        elif sid == "country_stats":
            zh = f"{title_zh}人口与 GDP；按人口分摊到一级行政区。"
            en = f"{title_en}: population and GDP, allocated to first-level regions by population."
        elif sid == "geonames":
            zh = f"{title_zh}人口 ≥1.5 万的城市点位；地图取 ≥30 万或一级行政区首府。"
            en = f"{title_en}: cities of 15,000+ people; the map shows 300,000+ or first-level capitals."
        elif sid == "wri_gppd":
            zh = f"{title_zh}电厂点位与装机容量，只绘制达到阈值的站点。"
            en = f"{title_en}: power-plant sites and capacity above the type threshold."
        elif sid == "ourairports":
            zh = f"{title_zh}大型与中型机场。"
            en = f"{title_en}: large and medium airports."
        if zh:
            s["description"] = zh
        if en and "description_en" in s:
            s["description_en"] = en
    return out


def subset(source: str, spec: dict) -> dict:
    src = REGIONS / source / "web" / "data"
    states = load_json(src / "states.json")
    world = load_json(src / "world.json")
    eu_map = load_json(REGIONS / "eu" / "state_countries.json") if source == "eu" else {}
    if [s.get("fips") for s in states] != [s.get("fips") for s in world["states"]]:
        raise SystemExit(f"{source}: states.json and world.json state order differ")

    keep_idx: list[int] = []
    iso_by_old: dict[int, str] = {}
    for i, state in enumerate(states):
        iso = country_for(source, state, eu_map)
        if iso is None:
            raise SystemExit(f"{source}: cannot map state {state.get('fips')} to a country")
        keep = True
        if "countries" in spec:
            keep = iso in spec["countries"]
        if spec.get("exclude_fips"):
            keep = keep and state.get("fips") not in spec["exclude_fips"]
        if keep:
            keep_idx.append(i)
            iso_by_old[i] = iso
    if not keep_idx:
        raise SystemExit(f"{source}: subset is empty")
    old_to_new = {old: new for new, old in enumerate(keep_idx)}
    new_states = []
    for old in keep_idx:
        s = copy.deepcopy(states[old])
        s["country"] = iso_by_old[old]
        new_states.append(s)
    recompute_state_ranks(new_states)
    kept_codes = {s["fips"] for s in new_states}

    old_owner = world["owner"]
    new_owner = []
    for o in old_owner:
        if o < 0:
            new_owner.append(o)
        else:
            new_owner.append(old_to_new.get(o, -2))

    new_world = copy.deepcopy(world)
    new_world["owner"] = new_owner
    new_world["states"] = [copy.deepcopy(world["states"][i]) for i in keep_idx]
    if "county" in world:
        new_county = []
        for idx, c in enumerate(world["county"]):
            o = old_owner[idx] if idx < len(old_owner) else -1
            new_county.append(-1 if (o >= 0 and o not in old_to_new) else c)
        new_world["county"] = new_county

    # Cities: keep those that touch a kept first-level region.
    cities = load_json(src / "cities.json")
    new_cities = []
    for city in cities:
        codes = [x for x in (city.get("states") or []) if x in kept_codes]
        if city.get("state") in kept_codes and city["state"] not in codes:
            codes.insert(0, city["state"])
        if not codes:
            continue
        c = copy.deepcopy(city)
        c["states"] = codes
        if c.get("state") not in kept_codes:
            c["state"] = codes[0]
        new_cities.append(c)
    recompute_city_ranks(new_cities)

    nation = copy.deepcopy(load_json(src / "nation.json"))
    pop = sum(s.get("population") or 0 for s in new_states)
    gdp = sum(s.get("gdp") or (s.get("yields") or {}).get("gold") or 0 for s in new_states)
    n = nation.setdefault("nation", {})
    if pop:
        n["population"] = round(pop)
    if gdp:
        n["gdp"] = gdp
        n.setdefault("yields", {})["gold"] = gdp
    gs = [(s.get("growth"), s.get("population") or 0) for s in new_states if s.get("growth") is not None]
    if gs and sum(w for _, w in gs):
        n["growth"] = sum(g * w for g, w in gs) / sum(w for _, w in gs)
    for key in ("vintage", "vintage_en", "gdp_vintage", "gdp_vintage_en"):
        if key in spec:
            nation[key] = spec[key]
    for y in nation.get("yields", []):
        if y.get("key") == "gold":
            if spec.get("yield_description"):
                y["description"] = spec["yield_description"]
            if spec.get("yield_description_en") and "description_en" in y:
                y["description_en"] = spec["yield_description_en"]

    lenses = copy.deepcopy(load_json(src / "lenses.json"))
    for lens in lenses.get("lenses", []):
        vals = lens.get("values")
        if isinstance(vals, list) and len(vals) == len(new_owner) and lens.get("format") != "category":
            kept_vals = [v for v, o in zip(vals, new_owner) if o >= 0 and v is not None]
            if kept_vals:
                lens["domain"] = [min(kept_vals), max(kept_vals)]

    resources = copy.deepcopy(load_json(src / "resources.json"))
    def resource_belongs(it: dict) -> bool:
        if it.get("state") in kept_codes:
            return True
        cell = it.get("cell")
        if isinstance(cell, int) and 0 <= cell < len(old_owner):
            return old_owner[cell] in old_to_new
        return False

    resources["items"] = [it for it in resources.get("items", []) if resource_belongs(it)]
    types = resources.get("types", [])
    unit_by_type = {t.get("id"): t.get("unit", "MW") for t in types}
    nat_summary = {}
    for t in types:
        rows = [it for it in resources["items"] if it.get("type") == t.get("id")]
        nat_summary[t.get("id")] = {
            "count": len(rows),
            "value": round(sum(float(it.get("value") or 0) for it in rows), 1) if rows else 0,
            "unit": t.get("unit", "MW"),
        }
    states_summary: dict[str, dict] = {}
    for it in resources["items"]:
        st = it.get("state")
        if not st:
            continue
        d = states_summary.setdefault(st, {}).setdefault(
            it.get("type"), {"count": 0, "value": 0, "unit": unit_by_type.get(it.get("type"), "MW")}
        )
        d["count"] += 1
        d["value"] = round(d["value"] + float(it.get("value") or 0), 1)
    summary = resources.setdefault("summary", {})
    summary["national"] = nat_summary
    summary["states"] = states_summary

    infrastructure = copy.deepcopy(load_json(src / "infrastructure.json"))
    def infra_belongs(it: dict) -> bool:
        if it.get("state") in kept_codes:
            return True
        cell = it.get("cell")
        if isinstance(cell, int) and 0 <= cell < len(old_owner):
            return old_owner[cell] in old_to_new
        return False
    for key in ("roads", "rail", "ports", "airports"):
        if isinstance(infrastructure.get(key), list):
            infrastructure[key] = [x for x in infrastructure[key] if infra_belongs(x)]
    if isinstance(infrastructure.get("rules"), dict) and "airports" in infrastructure["rules"]:
        infrastructure["rules"]["airports"] = (
            f"{spec['title_zh']}境内 OurAirports 大型与中型机场；没有吞吐量数据。"
        )

    sources = genericize_sources(load_json(src / "sources.json"), spec["title_zh"], spec["title"])
    out = {
        "world": new_world,
        "states": new_states,
        "cities": new_cities,
        "nation": nation,
        "lenses": lenses,
        "resources": resources,
        "infrastructure": infrastructure,
        "sources": sources,
    }
    for optional in ("military", "trade", "wonders"):
        path = src / f"{optional}.json"
        if path.exists():
            out[optional] = copy.deepcopy(load_json(path))
    return out


def patch_overrides(target: str, source: str, spec: dict) -> None:
    src_overrides = REGIONS / source / "web" / "overrides"
    dst_overrides = REGIONS / target / "web" / "overrides"
    if source != target and src_overrides.exists():
        shutil.copytree(src_overrides, dst_overrides, dirs_exist_ok=True)
    if not dst_overrides.exists():
        return
    zh = spec["title_zh"]
    title = spec["title"]
    page = dst_overrides / "index.html"
    if page.exists():
        doc = page.read_text(encoding="utf-8")
        doc = re.sub(
            r'(<div class="brand" title=")[^"]*(")',
            lambda m: m.group(1) + title.replace("&", "&amp;").replace('"', "&quot;") + m.group(2),
            doc,
            count=1,
        )
        doc = re.sub(
            r'(<span class="brand-text"[^>]*>).*?(</span>)',
            lambda m: m.group(1) + zh + m.group(2),
            doc,
            count=1,
        )
        doc = re.sub(
            r"(https://x-singularity\.github\.io/TheWorldIsFlatAgain/)[^/\"]+/",
            lambda m: m.group(1) + target + "/",
            doc,
        )
        page.write_text(doc, encoding="utf-8")
    i18n = dst_overrides / "js" / "i18n.js"
    if i18n.exists():
        text = i18n.read_text(encoding="utf-8")
        text = re.sub(
            r'document\.title = "[^"]*";',
            lambda m: f'document.title = "{zh}战略地图 — 真实数据";',
            text,
            count=1,
        )
        i18n.write_text(text, encoding="utf-8")


def write_layout(target: str, spec: dict) -> None:
    source = REGIONS / spec["source"] / "region.json"
    meta = load_json(source)
    meta.update({
        "id": target,
        "title": spec["title"],
        "native": spec["native"],
        "title_zh": spec["title_zh"],
        "description": spec["description"],
        "site_title": spec["site_title"],
        "default_lang": meta.get("default_lang", "zh"),
        "public": True,
        "scripts": {},
    })
    for key in ("world_title", "world_title_zh"):
        if spec.get(key):
            meta[key] = spec[key]
        else:
            meta.pop(key, None)
    write_json(REGIONS / target / "region.json", meta)
    patch_overrides(target, spec["source"], spec)
    readme = REGIONS / target / "README.md"
    if not readme.exists():
        readme.write_text(
            f"# {spec['title']} ({spec['title_zh']})\n\n"
            f"This dataset is a subset of the former `{spec['source']}` regional build "
            f"(`python3 tools/split_region.py {target}`). It keeps the source geometry, "
            "terrain, lenses and city points for the selected countries.\n",
            encoding="utf-8",
        )


def build_target(target: str, layout: bool = True) -> None:
    spec = SPECS[target]
    data = subset(spec["source"], spec)
    dest = REGIONS / target / "web" / "data"
    dest.mkdir(parents=True, exist_ok=True)
    for name, obj in data.items():
        write_json(dest / f"{name}.json", obj)
    if layout:
        write_layout(target, spec)
    print(f"[split] {target} <- {spec['source']}: {len(data['states'])} states, {len(data['cities'])} cities")


def main(argv: list[str]) -> int:
    targets = argv or ["ca", "au", "nz", "pac", "jp", "kr", "eur", "eu", "china"]
    for target in targets:
        if target not in SPECS:
            raise SystemExit(f"unknown split target: {target} (known: {', '.join(SPECS)})")
        build_target(target)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))

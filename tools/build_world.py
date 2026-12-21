#!/usr/bin/env python3
"""Build the world overview data from Natural Earth's 1:110m countries.

    uv run python tools/build_world.py

The output (`world/data/world.json`) is committed: it is small, deterministic,
and the GitHub Pages build does not need network access. Re-run this after
changing `world/region-map.json`; the source GeoJSON is cached under
`data/raw/` (git-ignored).

The countries are projected with the Winkel Tripel compromise projection and
stored as SVG path strings, so the page needs no mapping library. Natural Earth
1:110m is public domain; see NOTICE.md.
"""

from __future__ import annotations

import argparse
import json
import math
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/"
    "master/geojson/ne_110m_admin_0_countries.geojson"
)
DEFAULT_INPUT = ROOT / "data" / "raw" / "ne_110m_admin_0_countries.geojson"
DEFAULT_OUT = ROOT / "world" / "data" / "world.json"
REGION_MAP = ROOT / "world" / "region-map.json"

# Winkel Tripel compromise projection (standard parallel arccos(2/pi)).
PHI1 = math.acos(2.0 / math.pi)
SCALE = 180.0
CENTER_X, CENTER_Y = 500.0, 300.0
VIEWBOX = "0 0 1000 520"
MAX_LAT = 85.0
NAME_ZH_OVERRIDES = {"TWN": "台湾"}


def project(lon: float, lat: float) -> tuple[float, float]:
    """Project longitude/latitude in degrees to SVG coordinates."""
    lam = math.radians(max(-180.0, min(180.0, lon)))
    phi = math.radians(max(-MAX_LAT, min(MAX_LAT, lat)))
    alpha = math.acos(max(-1.0, min(1.0, math.cos(phi) * math.cos(lam / 2.0))))
    sinc = 1.0 if alpha < 1e-9 else math.sin(alpha) / alpha
    x = 0.5 * (lam * math.cos(PHI1) + 2.0 * math.cos(phi) * math.sin(lam / 2.0) / sinc)
    y = 0.5 * (phi + math.sin(phi) / sinc)
    return CENTER_X + SCALE * x, CENTER_Y - SCALE * y


def ring_path(ring: list[list[float]]) -> str:
    """One SVG subpath (or several, split at the antimeridian)."""
    points: list[tuple[float, float]] = []
    for lon, lat, *_ in ring:
        x, y = project(lon, lat)
        if points and abs(x - points[-1][0]) > 300:
            points.append((float("nan"), float("nan")))
        points.append((x, y))

    parts: list[list[tuple[float, float]]] = [[]]
    for point in points:
        if math.isnan(point[0]):
            parts.append([])
        else:
            parts[-1].append(point)

    out: list[str] = []
    for part in parts:
        cleaned: list[tuple[float, float]] = []
        for point in part:
            rounded = (round(point[0], 1), round(point[1], 1))
            if not cleaned or cleaned[-1] != rounded:
                cleaned.append(rounded)
        if len(cleaned) >= 3:
            out.append("M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in cleaned) + "Z")
    return "".join(out)


def geometry_path(geometry: dict) -> str:
    kind = geometry.get("type")
    if kind == "Polygon":
        return "".join(ring_path(ring) for ring in geometry.get("coordinates", []))
    if kind == "MultiPolygon":
        return "".join(
            ring_path(ring)
            for polygon in geometry.get("coordinates", [])
            for ring in polygon
        )
    return ""


def download(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    print(f"[world] downloading {SOURCE_URL}")
    request = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "theworldisflatagain-build"})
    with urllib.request.urlopen(request, timeout=120) as response:
        path.write_bytes(response.read())


def build(source: Path, out: Path) -> dict:
    if not source.exists():
        download(source)

    mapping = json.loads(REGION_MAP.read_text(encoding="utf-8"))
    exclude = set(mapping.get("exclude", []))
    by_code: dict[str, str] = {}
    for rid, codes in mapping["regions"].items():
        for code in codes:
            if code in by_code:
                raise SystemExit(f"{code} is in both {by_code[code]} and {rid}")
            by_code[code] = rid

    manifest: dict[str, dict] = {}
    for path in sorted((ROOT / "regions").glob("*/region.json")):
        meta = json.loads(path.read_text(encoding="utf-8"))
        manifest[meta["id"]] = meta

    geo = json.loads(source.read_text(encoding="utf-8"))
    countries: list[dict] = []
    seen: set[str] = set()
    unknown_mapping = set(by_code) - {
        f["properties"].get("ADM0_A3") for f in geo["features"]
    }
    if unknown_mapping:
        raise SystemExit(f"mapping lists unknown countries: {', '.join(sorted(unknown_mapping))}")

    for feature in geo["features"]:
        props = feature["properties"]
        code = props.get("ADM0_A3")
        if not code or code in exclude:
            continue
        seen.add(code)
        name = props.get("NAME") or code
        population = props.get("POP_EST")
        try:
            population = int(round(float(population))) if population is not None else None
        except (TypeError, ValueError):
            population = None
        countries.append(
            {
                "iso": code,
                "name": name,
                "name_zh": NAME_ZH_OVERRIDES.get(code, props.get("NAME_ZH") or name),
                "region": by_code.get(code, "other"),
                "population": population,
                "path": geometry_path(feature["geometry"]),
            }
        )

    empty = [c["iso"] for c in countries if not c["path"]]
    if empty:
        raise SystemExit(f"no drawable geometry for: {', '.join(empty)}")

    countries.sort(key=lambda c: c["name"])

    regions: list[dict] = []
    for rid in mapping["regions"]:
        meta = manifest.get(rid, {})
        own = [c for c in countries if c["region"] == rid]
        paused = bool(meta.get("paused"))
        regions.append(
            {
                "id": rid,
                "title": meta.get("world_title") or meta.get("title", rid),
                "title_zh": meta.get("world_title_zh")
                or meta.get("title_zh")
                or meta.get("native")
                or meta.get("title", rid),
                "countries": len(own),
                "population": sum(c["population"] or 0 for c in own),
                "href": None if paused else f"../{rid}/",
                "paused": paused,
            }
        )

    data = {
        "source": "Natural Earth 1:110m Admin 0 Countries",
        "source_url": SOURCE_URL,
        "license": "Public domain",
        "projection": "Winkel Tripel",
        "viewBox": VIEWBOX,
        "regions": regions,
        "other": sum(1 for c in countries if c["region"] == "other"),
        "countries": countries,
    }

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(
        f"[world] {len(countries)} countries, {len(regions)} regions, "
        f"{data['other']} without a regional map → {out.relative_to(ROOT)}"
    )
    return data


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()
    build(args.input, args.out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

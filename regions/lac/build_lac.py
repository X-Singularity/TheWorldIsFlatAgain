#!/usr/bin/env python3
"""Latin America & Caribbean prototype builder for the usaciv engine.

Produces web-lac/data/{world,cities,states,nation,lenses,resources,
infrastructure,sources}.json from data/raw/:

  * Natural Earth 1:110m countries (26) + geoBoundaries ADM0 (7 small islands)
  * ETOPO1 subset (etopo_lac.csv), ESA CCI land cover 2020
  * Natural Earth 1:50m lakes/rivers
  * geoBoundaries ADM1 (33 countries, 554 units)
  * WorldPop 1 km population rasters
  * Kontur Population 22 km H3 (2023-11) as outlier baseline
  * GeoNames cities15000 (LAC rows)
  * WRI Global Power Plant Database, OurAirports

Country population/GDP are Natural Earth's POP_EST / GDP_MD (2019 vintage;
seven small Caribbean states supplied separately). The projection is a
southern-hemisphere Albers (std parallels 5°S/40°S).
"""
from __future__ import annotations

import csv
import json
import math
import sqlite3
from collections import defaultdict
from pathlib import Path

import h3
import numpy as np
import rasterio
from rasterio.mask import mask as rio_mask
from shapely.geometry import MultiPolygon, Point, Polygon, box, mapping, shape
from shapely.prepared import prep
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[2]  # repository root
RAW = ROOT / "data" / "raw"
OUT = ROOT / "regions" / "lac" / "web" / "data"
R_EARTH = 6371.0088
SQRT3 = math.sqrt(3)
HEX_R = 18.0
HEX_AREA = 1.5 * SQRT3 * HEX_R * HEX_R
BBOX = box(-120, -57, -32, 34)
CORE = box(-119, -56, -33, 33)
LAC = {"MEX", "BLZ", "CRI", "SLV", "GTM", "HND", "NIC", "PAN",
       "ARG", "BOL", "BRA", "CHL", "COL", "ECU", "GUY", "PRY", "PER", "SUR", "URY", "VEN",
       "CUB", "DOM", "HTI", "JAM", "BHS", "TTO", "BRB", "LCA", "GRD", "ATG", "DMA", "VCT", "KNA"}
LAC_EXTRA = ("FLK",)
# Natural Earth 110m omits these tiny island states.
ADM0_FALLBACK = {
    "BRB": ("brb", "Barbados", "巴巴多斯", 287_025, 5.209e9),
    "LCA": ("lca", "Saint Lucia", "圣卢西亚", 182_790, 2.134e9),
    "GRD": ("grd", "Grenada", "格林纳达", 112_003, 1.249e9),
    "ATG": ("atg", "Antigua and Barbuda", "安提瓜和巴布达", 97_118, 1.729e9),
    "DMA": ("dma", "Dominica", "多米尼克", 71_808, 0.604e9),
    "VCT": ("vct", "Saint Vincent and the Grenadines", "圣文森特和格林纳丁斯", 110_589, 0.826e9),
    "KNA": ("kna", "Saint Kitts and Nevis", "圣基茨和尼维斯", 52_823, 1.043e9),
}


class AlbersLAC:
    """Albers equal-area for Latin America: 5°S/40°S, central meridian 60°W.

    Southern-hemisphere Albers has n < 0, so the inverse picks the negative
    root for rho and unwinds the half-turn that a negative rho adds to atan2.
    """

    def __init__(self, lat1=-5.0, lat2=-40.0, lat0=0.0, lon0=-60.0):
        p1, p2, p0 = map(math.radians, (lat1, lat2, lat0))
        self.lon0 = math.radians(lon0)
        self.n = (math.sin(p1) + math.sin(p2)) / 2
        self.c = math.cos(p1) ** 2 + 2 * self.n * math.sin(p1)
        self.rho0 = R_EARTH * math.sqrt(self.c - 2 * self.n * math.sin(p0)) / self.n

    def __call__(self, lon, lat):
        rho = R_EARTH * math.sqrt(self.c - 2 * self.n * math.sin(math.radians(lat))) / self.n
        theta = self.n * (math.radians(lon) - self.lon0)
        return rho * math.sin(theta), self.rho0 - rho * math.cos(theta)

    def inverse(self, x, y):
        dy = self.rho0 - y
        rho = -math.hypot(x, dy) if self.n < 0 else math.hypot(x, dy)
        theta = math.atan2(x, dy)
        if self.n < 0:
            theta = theta - math.pi if theta > 0 else theta + math.pi
        s = (self.c - (rho * self.n / R_EARTH) ** 2) / (2 * self.n)
        return math.degrees(self.lon0 + theta / self.n), math.degrees(
            math.asin(max(-1.0, min(1.0, s)))
        )


PROJ = AlbersLAC()


class Grid:
    def __init__(self, radius, cols, rows):
        self.radius, self.cols, self.rows = radius, cols, rows

    @property
    def size(self):
        return self.cols * self.rows

    def center(self, col, row):
        return SQRT3 * self.radius * (col + 0.5 * (row & 1)), 1.5 * self.radius * row

    def cell_at(self, x, y):
        q = (SQRT3 / 3 * x - y / 3) / self.radius
        r = (2 / 3 * y) / self.radius
        cx, cz = q, r
        cy = -cx - cz
        rx, ry, rz = math.floor(cx + 0.5), math.floor(cy + 0.5), math.floor(cz + 0.5)
        dx, dy, dz = abs(rx - cx), abs(ry - cy), abs(rz - cz)
        if dx > dy and dx > dz:
            rx = -ry - rz
        elif dy <= dz:
            rz = -rx - ry
        row = rz
        col = rx + (row - (row & 1)) // 2
        if 0 <= col < self.cols and 0 <= row < self.rows:
            return row * self.cols + col
        return -1


def rings_of(geom):
    if geom.geom_type == "Polygon":
        return [geom]
    return list(getattr(geom, "geoms", []))


def project_geom_bounds(geoms):
    xs, ys = [], []
    for g in geoms:
        for poly in rings_of(g):
            for x, y in poly.exterior.coords:
                px, py = PROJ(x, y)
                xs.append(px)
                ys.append(py)
    return min(xs), min(ys), max(xs), max(ys)


def project_geom(geom):
    """Project a lon/lat Polygon/MultiPolygon into map kilometres (to_map)."""

    def poly(p):
        ext = [to_map(x, y) for x, y in p.exterior.coords]
        holes = [[to_map(x, y) for x, y in r.coords] for r in p.interiors]
        return Polygon(ext, holes)

    if geom.geom_type == "Polygon":
        return poly(geom)
    return MultiPolygon([poly(p) for p in geom.geoms])


# ── countries & regions ─────────────────────────────────────────────────────
ne = json.loads((RAW / "ne_countries.geojson").read_text())
country = {}
for f in ne["features"]:
    p = f["properties"]
    iso = p.get("ISO_A3")
    if iso in (None, "", "-99"):
        iso = p.get("ADM0_A3") or p.get("SU_A3")
    if (iso not in LAC and iso not in LAC_EXTRA) or iso in country:
        continue
    g = shape(f["geometry"])
    if not g.is_valid:
        g = g.buffer(0)
    g = g.intersection(BBOX)
    if g.is_empty:
        continue
    country[iso] = {
        "name": p.get("NAME_EN") or p.get("NAME") or iso,
        "zh": p.get("NAME_ZH") or p.get("NAME_EN") or iso,
        "geom": g,
        "pop": float(p.get("POP_EST") or 0),
        "gdp": float(p.get("GDP_MD") or 0) * 1e6,
        "gdp_year": int(p.get("GDP_YEAR") or 2019),
        "cells": [],
    }

for iso, (slug, name, zh, pop, gdp) in ADM0_FALLBACK.items():
    if iso in country:
        continue
    src = json.loads((RAW / f"{slug}-adm0.geojson").read_text())
    g = shape(src["features"][0]["geometry"])
    if not g.is_valid:
        g = g.buffer(0)
    g = g.intersection(BBOX)
    country[iso] = {"name": name, "zh": zh, "geom": g, "pop": pop, "gdp": gdp,
                    "gdp_year": 2019, "cells": []}

REGION_LEVEL = {iso: "ADM1" for iso in sorted(LAC)}  # stable order across processes
SINGLE: list[str] = []
FORCE_LAND = set(LAC_EXTRA)


def short_code(name: str, used: set) -> str:
    stop = {"AND", "OF", "UPON", "THE", "CITY", "COUNTY", "BOROUGH", "ON",
            "LA", "EL", "LOS", "LAS", "DE", "DEL", "STATE", "PROVINCE",
            "DEPARTMENT", "REGION", "DISTRICT"}
    words = [w for w in "".join(ch if ch.isalpha() else " " for ch in name.upper()).split()
             if w not in stop]
    if not words:
        base = "LAC"
    elif len(words) == 1:
        base = words[0][:5]
    elif len(words) == 2:
        base = words[0][0] + words[1][0]
    else:
        base = "".join(w[0] for w in words[:4])
    code, k = base, 2
    while code in used:
        code = f"{base[:3]}{k}"
        k += 1
    used.add(code)
    return code


states = []
used_codes: set = set()


def clean_region_name(name: str) -> str:
    for suf in (" Province", " Department", " Region", " District", " State"):
        if name.endswith(suf):
            name = name[: -len(suf)]
    return name.strip()


def add_region(iso: str, name: str, geom) -> None:
    name = clean_region_name(name)
    if not geom.is_valid:
        geom = geom.buffer(0)
    c = geom.representative_point()
    if not CORE.contains(c):
        return
    geom = geom.intersection(BBOX)
    if geom.is_empty:
        return
    states.append({
        "index": len(states), "name": name, "zh": name,
        "abbr": short_code(name, used_codes), "country": iso,
        "geom": geom, "prep": prep(geom), "cells": [],
        "pop": 0.0, "gdp": 0.0, "gdp_year": country[iso]["gdp_year"],
    })


for iso, level in REGION_LEVEL.items():
    adm = json.loads((RAW / "lac_adm" / f"{iso}-{level}.geojson").read_text())
    for j, f in enumerate(adm["features"]):
        nm = (f["properties"].get("shapeName") or "").strip() or f"{iso}-{j + 1}"
        add_region(iso, nm, shape(f["geometry"]))
NE_ADM1 = json.loads((RAW / "ne_admin1_10m.geojson").read_text())["features"]
for iso in LAC_EXTRA:
    rows = [f for f in NE_ADM1 if f["properties"].get("adm0_a3") == iso]
    rows.sort(key=lambda f: (f["properties"].get("name") or ""))
    if not rows:
        add_region(iso, country[iso]["name"], country[iso]["geom"])
    else:
        for f in rows:
            add_region(
                iso,
                f["properties"].get("name") or country[iso]["name"],
                shape(f["geometry"]),
            )

print("countries", len(country), "regions", len(states), "single", SINGLE)

minx, miny, maxx, maxy = project_geom_bounds([s["geom"] for s in states])
MARGIN_X, MARGIN_Y = 1200.0, 100.0
width = maxx - minx + 2 * MARGIN_X
height = maxy - miny + 2 * MARGIN_Y


def to_map(lon, lat):
    x, y = PROJ(lon, lat)
    return x - minx + MARGIN_X, maxy - y + MARGIN_Y


def from_map(x, y):
    return PROJ.inverse(x + minx - MARGIN_X, maxy + MARGIN_Y - y)


grid = Grid(HEX_R, math.ceil(width / (SQRT3 * HEX_R)) + 1,
            math.ceil(height / (1.5 * HEX_R)) + 1)
print("grid", grid.cols, "x", grid.rows, "=", grid.size,
      f"{width:.0f}x{height:.0f} km")

# ── terrain ─────────────────────────────────────────────────────────────────
samples = []
with (RAW / "etopo_lac.csv").open() as fh:
    for r in csv.reader(fh):
        try:
            samples.append((float(r[0]), float(r[1]), float(r[2])))
        except (ValueError, IndexError):
            pass
lats = sorted({s[0] for s in samples})
lons = sorted({s[1] for s in samples})
lat_i = {v: i for i, v in enumerate(lats)}
lon_i = {v: i for i, v in enumerate(lons)}
terrain = np.full((len(lats), len(lons)), np.nan)
for la, lo, al in samples:
    terrain[lat_i[la], lon_i[lo]] = al


def terrain_at(lon, lat):
    i = int(round((lat - lats[0]) / (lats[1] - lats[0])))
    j = int(round((lon - lons[0]) / (lons[1] - lons[0])))
    vals = []
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            a, b = i + di, j + dj
            if 0 <= a < len(lats) and 0 <= b < len(lons) and not np.isnan(terrain[a, b]):
                vals.append(terrain[a, b])
    return vals


# ── foreign land / lakes / cover ────────────────────────────────────────────
foreign = []
home = []
for f in ne["features"]:
    p = f["properties"]
    iso = p.get("ISO_A3")
    if iso in (None, "", "-99"):
        iso = p.get("ADM0_A3") or p.get("SU_A3")
    g = shape(f["geometry"])
    if not g.is_valid:
        g = g.buffer(0)
    if g.is_empty:
        continue
    if iso in LAC:
        home.append(g)
    else:
        foreign.append(g)
foreign_tree = STRtree(foreign)
home_tree = STRtree(home)

lakes_path = RAW / "ne_lakes50.geojson" if (RAW / "ne_lakes50.geojson").exists() else RAW / "ne_lakes.geojson"
ne_lakes = [shape(f["geometry"]) for f in json.loads(lakes_path.read_text())["features"]]
ne_lakes = [g if g.is_valid else g.buffer(0) for g in ne_lakes]
lake_tree = STRtree(ne_lakes)

LC_GRID = np.load(RAW / "landcover_lac_0p02.npy")
LC_LON0, LC_LAT1, LC_RES = -125.0, 40.0, 0.02
LC_GROUP = {
    10: "crop", 11: "crop", 12: "crop", 20: "crop", 30: "crop", 40: "crop",
    50: "forest", 60: "forest", 61: "forest", 62: "forest", 70: "forest",
    71: "forest", 72: "forest", 80: "forest", 81: "forest", 82: "forest", 90: "forest",
    100: "shrub", 110: "grass", 120: "shrub", 121: "shrub", 122: "shrub",
    130: "grass", 140: "grass", 150: "grass", 151: "shrub", 152: "shrub", 153: "grass",
    160: "wetland", 170: "wetland", 180: "wetland", 190: "urban",
    200: "barren", 201: "barren", 202: "barren", 210: "water", 220: "ice",
}
LC_EVERGREEN = {50, 70, 71, 72}
LC_DECIDUOUS = {60, 61, 62, 80, 81, 82}


def lc_at(lon, lat):
    col = int(round((lon - LC_LON0) / LC_RES))
    row = int(round((LC_LAT1 - lat) / LC_RES))
    if 0 <= row < LC_GRID.shape[0] and 0 <= col < LC_GRID.shape[1]:
        return int(LC_GRID[row, col])
    return 0


rivers_path = RAW / "ne_rivers50.geojson" if (RAW / "ne_rivers50.geojson").exists() else RAW / "ne_rivers.geojson"
ne_rivers = []
for f in json.loads(rivers_path.read_text())["features"]:
    p = f["properties"]
    g = shape(f["geometry"])
    lines = list(g.geoms) if g.geom_type == "MultiLineString" else [g] if g.geom_type == "LineString" else []
    for ln in lines:
        xs = [c[0] for c in ln.coords]
        ys = [c[1] for c in ln.coords]
        if max(xs) < -130 or min(xs) > -15 or max(ys) < -60 or min(ys) > 40:
            continue
        pts = []
        for lon, lat in ln.coords:
            x, y = to_map(lon, lat)
            pts.extend([round(x, 1), round(y, 1)])
        ne_rivers.append({"name": p.get("name"), "rank": p.get("scalerank", 10), "pts": pts})

# ── cells ───────────────────────────────────────────────────────────────────
N = grid.size
owner = [-1] * N
water = [1] * N
elev = [0] * N
elev_max = [0] * N
relief = [0] * N
cover = [0] * N
pct = {k: [0] * N for k in ("forest", "crop", "pasture", "grass", "shrub", "wetland", "developed")}
cell_xy = [None] * N
cell_ll = [None] * N

for row in range(grid.rows):
    for col in range(grid.cols):
        ci = row * grid.cols + col
        x, y = grid.center(col, row)
        lon, lat = from_map(x, y)
        cell_xy[ci] = (x, y)
        cell_ll[ci] = (lon, lat)
        pt = Point(lon, lat)
        st = next((s for s in states if s["prep"].contains(pt)), None)
        in_lake = any(ne_lakes[j].contains(pt) for j in lake_tree.query(pt))
        vals = terrain_at(lon, lat)
        land_vals = [v for v in vals if v >= -100]
        if st is not None:
            owner[ci] = st["index"]
            st["cells"].append(ci)
            if in_lake:
                water[ci] = 3
                elev[ci] = int(min(0, np.mean(vals))) if vals else 0
            else:
                water[ci] = 0
                if land_vals:
                    elev[ci] = int(round(np.mean(land_vals)))
                    elev_max[ci] = int(round(max(land_vals)))
                    spread = max(land_vals) - min(land_vals)
                else:
                    spread = 0
                m = elev[ci]
                relief[ci] = 3 if m >= 2700 or spread >= 1500 else 2 if m >= 2300 or spread >= 500 else 1 if spread >= 85 else 0
            classes = [lc_at(*cell_ll[ci])]
            for k in range(6):
                ang = math.radians(60 * k)
                sx, sy = x + 0.55 * HEX_R * math.cos(ang), y + 0.55 * HEX_R * math.sin(ang)
                classes.append(lc_at(*from_map(sx, sy)))
            land = [LC_GROUP.get(c, "barren") for c in classes if c and c != 210]
            if not land and water[ci] == 0:
                water[ci] = 3
            else:
                total = len(land) or 1
                cnt = defaultdict(int)
                for g in land:
                    cnt[g] += 1
                for k in pct:
                    pct[k][ci] = int(round(100 * cnt.get(k, 0) / total))
                pct["developed"][ci] = int(round(100 * cnt.get("urban", 0) / total))
                pct["forest"][ci] = int(round(100 * cnt.get("forest", 0) / total))
                if pct["developed"][ci] >= 30:
                    cover[ci] = 9
                else:
                    top = max(cnt, key=cnt.get) if cnt else "grass"
                    if top == "forest":
                        if sum(1 for c in classes if c in LC_EVERGREEN) >= sum(1 for c in classes if c in LC_DECIDUOUS):
                            cover[ci] = 2
                        else:
                            cover[ci] = 1
                    cover[ci] = {"forest": cover[ci], "shrub": 4, "grass": 5, "crop": 7,
                                 "wetland": 8, "urban": 9, "barren": 10, "ice": 11}.get(top, 5)
            if st["country"] in FORCE_LAND and not in_lake:
                water[ci] = 0
                if not cover[ci]:
                    cover[ci] = 10
        else:
            if in_lake:
                water[ci] = 3
                if vals:
                    depth = [v for v in vals if v <= 0] or vals
                    elev[ci] = int(round(np.mean(depth)))
            else:
                is_home = any(home[j].contains(pt) for j in home_tree.query(pt))
                is_foreign = any(foreign[j].contains(pt) for j in foreign_tree.query(pt))
                if is_home or is_foreign:
                    owner[ci] = -2
                    water[ci] = 0
                    if land_vals:
                        elev[ci] = int(round(np.mean(land_vals)))
                else:
                    water[ci] = 1
                    if vals:
                        depth = [v for v in vals if v <= 0] or vals
                        elev[ci] = int(round(np.mean(depth)))
                    else:
                        elev[ci] = -4000

for row in range(grid.rows):
    for col in range(grid.cols):
        ci = row * grid.cols + col
        if water[ci] not in (1, 2):
            continue
        neighbours = []
        for dc, dr in ((1, 0), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1)):
            c, r = col + dc, row + dr
            if 0 <= c < grid.cols and 0 <= r < grid.rows:
                neighbours.append(r * grid.cols + c)
        if any(owner[n] >= 0 or water[n] == 3 for n in neighbours) or elev[ci] > -200:
            water[ci] = 2

# ── population: WorldPop 1 km rasters → regions ─────────────────────────────
hex_pop = [0.0] * N
state_pop_raw = [0.0] * len(states)

for s in states:
    sg = project_geom(s["geom"])
    if not sg.is_valid:
        sg = sg.buffer(0)
    s["proj_centroid"] = (sg.centroid.x, sg.centroid.y)

by_country = {}
for s in states:
    by_country.setdefault(s["country"], []).append(s)

for iso, group in by_country.items():
    path = RAW / "worldpop" / f"{iso}.tif"
    if not path.exists():
        for s in group:
            state_pop_raw[s["index"]] = s["geom"].area
        continue
    with rasterio.open(path) as ds:
        nodata = ds.nodata

        def pop_in(geom):
            try:
                out, _ = rio_mask(ds, [mapping(geom)], crop=True, filled=True)
            except Exception:
                return 0.0
            if nodata is not None:
                out = np.where(out == nodata, 0.0, out)
            return float(out.sum(dtype="float64"))

        for s in group:
            state_pop_raw[s["index"]] = pop_in(s["geom"])
            for ci in s["cells"]:
                c, r = ci % grid.cols, ci // grid.cols
                cx, cy = grid.center(c, r)
                ring = []
                for k in range(6):
                    ang = math.radians(30 + 60 * k)
                    lon, lat = from_map(cx + HEX_R * math.cos(ang), cy + HEX_R * math.sin(ang))
                    ring.append((lon, lat))
                hex_pop[ci] = pop_in(Polygon(ring))

proj_states = []
for s in states:
    sg = project_geom(s["geom"])
    if not sg.is_valid:
        sg = sg.buffer(0)
    proj_states.append(sg)
state_tree = STRtree(proj_states)
kontur_raw = [0.0] * len(states)
conn = sqlite3.connect(RAW / "kontur_pop_r4.gpkg")
for h3id, pop in conn.execute("select h3, population from population where population > 0"):
    try:
        lat, lon = h3.cell_to_latlng(h3id)
    except Exception:
        continue
    x, y = to_map(lon, lat)
    if not (-40 <= x <= width + 40 and -40 <= y <= height + 40):
        continue
    try:
        boundary = h3.cell_to_boundary(h3id)
    except Exception:
        continue
    poly = Polygon([to_map(lo, la) for la, lo in boundary])
    if not poly.is_valid:
        poly = poly.buffer(0)
    area = poly.area
    if area <= 0:
        continue
    for pos in state_tree.query(poly):
        try:
            inter = poly.intersection(proj_states[pos])
        except Exception:
            continue
        if not inter.is_empty:
            kontur_raw[pos] += pop * min(1.0, inter.area / area)
conn.close()

country_wp = {}
for s in states:
    country_wp[s["country"]] = country_wp.get(s["country"], 0.0) + state_pop_raw[s["index"]]
flagged = set()
for s in states:
    i = s["index"]
    if (state_pop_raw[i] > 20 * kontur_raw[i] and state_pop_raw[i] > 0.15 * country_wp[s["country"]]):
        print("outlier", s["country"], s["name"], int(state_pop_raw[i]), "-> kontur", int(kontur_raw[i]))
        state_pop_raw[i] = kontur_raw[i]
        flagged.add(i)
for s in states:
    i = s["index"]
    if state_pop_raw[i] <= 0:
        c = country[s["country"]]
        share = (s["geom"].area / c["geom"].area) if c["geom"].area else 0.0
        state_pop_raw[i] = c["pop"] * share

country_raw = {}
for s in states:
    country_raw[s["country"]] = country_raw.get(s["country"], 0.0) + state_pop_raw[s["index"]]
for s in states:
    c = country[s["country"]]
    raw = country_raw[s["country"]]
    scale = (c["pop"] / raw) if raw else 0.0
    s["pop"] = state_pop_raw[s["index"]] * scale
    s["gdp"] = c["gdp"] * (s["pop"] / c["pop"]) if c["pop"] else 0.0

for s in states:
    total = sum(hex_pop[ci] for ci in s["cells"])
    if total > 0 and s["pop"] > 0:
        factor = s["pop"] / total
        for ci in s["cells"]:
            hex_pop[ci] *= factor
    elif s["cells"] and s["pop"] > 0:
        per = s["pop"] / len(s["cells"])
        for ci in s["cells"]:
            hex_pop[ci] = per

for s in states:
    if s["index"] in flagged and s["cells"] and s["pop"] > 0:
        per = s["pop"] / len(s["cells"])
        for ci in s["cells"]:
            hex_pop[ci] = per
print("population", int(sum(hex_pop)), "regions", len(states))

# ── cities ──────────────────────────────────────────────────────────────────
ISO2 = {
    "MEX": "MX", "BLZ": "BZ", "CRI": "CR", "SLV": "SV", "GTM": "GT", "HND": "HN",
    "NIC": "NI", "PAN": "PA",
    "ARG": "AR", "BOL": "BO", "BRA": "BR", "CHL": "CL", "COL": "CO", "ECU": "EC",
    "GUY": "GY", "PRY": "PY", "PER": "PE", "SUR": "SR", "URY": "UY", "VEN": "VE",
    "CUB": "CU", "DOM": "DO", "HTI": "HT", "JAM": "JM", "BHS": "BS", "TTO": "TT",
    "BRB": "BB", "LCA": "LC", "GRD": "GD", "ATG": "AG", "DMA": "DM", "VCT": "VC", "KNA": "KN",
    "FLK": "FK",
}
BY_ISO2 = {v: k for k, v in ISO2.items()}
CITY_ZH = {
    "Stanley": "斯坦利",
    "Mexico City": "墨西哥城", "São Paulo": "圣保罗", "Sao Paulo": "圣保罗",
    "Rio de Janeiro": "里约热内卢", "Buenos Aires": "布宜诺斯艾利斯",
    "Lima": "利马", "Bogotá": "波哥大", "Bogota": "波哥大",
    "Santiago": "圣地亚哥", "Caracas": "加拉加斯", "Havana": "哈瓦那",
    "Santo Domingo": "圣多明各", "Guatemala City": "危地马拉城",
    "San Salvador": "圣萨尔瓦多", "Tegucigalpa": "特古西加尔巴",
    "Managua": "马那瓜", "San José": "圣何塞", "San Jose": "圣何塞",
    "Panama City": "巴拿马城", "Quito": "基多", "Guayaquil": "瓜亚基尔",
    "La Paz": "拉巴斯", "Santa Cruz de la Sierra": "圣克鲁斯",
    "Sucre": "苏克雷", "Asunción": "亚松森", "Asuncion": "亚松森",
    "Montevideo": "蒙得维的亚", "Brasília": "巴西利亚", "Brasilia": "巴西利亚",
    "Belo Horizonte": "贝洛奥里藏特", "Salvador": "萨尔瓦多",
    "Fortaleza": "福塔莱萨", "Recife": "累西腓", "Porto Alegre": "阿雷格里港",
    "Curitiba": "库里蒂巴", "Manaus": "马瑙斯", "Belém": "贝伦", "Belem": "贝伦",
    "Goiânia": "戈亚尼亚", "Goiania": "戈亚尼亚", "Campinas": "坎皮纳斯",
    "Medellín": "麦德林", "Medellin": "麦德林", "Cali": "卡利",
    "Barranquilla": "巴兰基亚", "Cartagena": "卡塔赫纳",
    "Maracaibo": "马拉开波", "Valencia": "巴伦西亚", "Maracay": "马拉凯",
    "Barquisimeto": "巴基西梅托", "Córdoba": "科尔多瓦", "Cordoba": "科尔多瓦",
    "Rosario": "罗萨里奥", "Mendoza": "门多萨", "La Plata": "拉普拉塔",
    "Mar del Plata": "马德普拉塔", "Concepción": "康塞普西翁",
    "Concepcion": "康塞普西翁", "Valparaíso": "瓦尔帕莱索",
    "Valparaiso": "瓦尔帕莱索", "Arequipa": "阿雷基帕", "Trujillo": "特鲁希略",
    "Cusco": "库斯科", "Cuenca": "昆卡", "Manta": "曼塔",
    "Kingston": "金斯敦", "Port-au-Prince": "太子港",
    "Santiago de los Caballeros": "圣地亚哥-德洛斯卡瓦列罗斯",
    "Nassau": "拿骚", "Port of Spain": "西班牙港", "Bridgetown": "布里奇敦",
    "Castries": "卡斯特里", "St. George's": "圣乔治", "Saint George's": "圣乔治",
    "Roseau": "罗索", "Kingstown": "金斯敦", "Basseterre": "巴斯特尔",
    "Belmopan": "贝尔莫潘", "Georgetown": "乔治敦", "Paramaribo": "帕拉马里博",
    "Tijuana": "蒂华纳", "León": "莱昂", "Leon": "莱昂",
    "Puebla": "普埃布拉", "Guadalajara": "瓜达拉哈拉", "Monterrey": "蒙特雷",
    "Mérida": "梅里达", "Merida": "梅里达", "Cancún": "坎昆", "Cancun": "坎昆",
    "Acapulco de Juárez": "阿卡普尔科", "Veracruz": "韦拉克鲁斯",
    "Chihuahua": "奇瓦瓦", "Hermosillo": "埃莫西约", "Culiacán": "库利亚坎",
    "Culiacan": "库利亚坎", "Morelia": "莫雷利亚", "Querétaro": "克雷塔罗",
    "Queretaro": "克雷塔罗", "Toluca": "托卢卡", "Oaxaca": "瓦哈卡",
    "Villahermosa": "比利亚埃尔莫萨", "Mexicali": "墨西卡利",
    "Ciudad Juárez": "华雷斯", "Ciudad Juarez": "华雷斯",
    "San Luis Potosí": "圣路易斯波托西", "Saltillo": "萨尔蒂约",
    "Torreón": "托雷翁", "Torreon": "托雷翁", "Reynosa": "雷诺萨",
    "Matamoros": "马塔莫罗斯", "Ensenada": "恩塞纳达", "La Paz": "拉巴斯",
    "San Pedro Sula": "圣佩德罗苏拉", "Santa Ana": "圣安娜",
    "San Miguelito": "圣米格利托", "Santo André": "圣安德烈",
    "Osasco": "奥萨斯库", "Guarulhos": "瓜鲁柳斯",
    "Nova Iguaçu": "新伊瓜苏", "São Gonçalo": "圣贡萨洛",
    "Duque de Caxias": "杜克德卡希亚斯", "Sorocaba": "索罗卡巴",
    "Ribeirão Preto": "里贝朗普雷图", "Uberlândia": "乌贝兰迪亚",
    "Aracaju": "阿拉卡茹", "Maceió": "马塞约", "Natal": "纳塔尔",
    "Teresina": "特雷西纳", "São Luís": "圣路易斯", "Palmas": "帕尔马斯",
    "Cuiabá": "库亚巴", "Campo Grande": "大坎普", "Porto Velho": "波多韦柳",
    "Rio Branco": "里奥布兰科", "Macapá": "马卡帕", "Boa Vista": "博阿维斯塔",
    "Florianópolis": "弗洛里亚诺波利斯", "Vitória": "维多利亚",
    "João Pessoa": "若昂佩索阿", "Jaboatão": "雅博阿唐",
    "Bucaramanga": "布卡拉曼加", "Pereira": "佩雷拉", "Santa Marta": "圣玛尔塔",
    "Ibagué": "伊瓦格", "Manizales": "马尼萨莱斯", "Pasto": "帕斯托",
    "Machala": "马查拉", "Loja": "洛哈", "Ambato": "安巴托",
    "Arica": "阿里卡", "Iquique": "伊基克", "Antofagasta": "安托法加斯塔",
    "Temuco": "特木科", "Puerto Montt": "蒙特港", "Punta Arenas": "蓬塔阿雷纳斯",
    "Salta": "萨尔塔", "Tucumán": "图库曼", "Neuquén": "内乌肯",
    "Bahía Blanca": "布兰卡港", "Resistencia": "雷西斯滕西亚",
    "Ciudad del Este": "埃斯特城", "Encarnación": "恩卡纳西翁",
    "Cochabamba": "科恰班巴", "El Alto": "埃尔阿尔托", "Oruro": "奥鲁罗",
    "Potosí": "波托西", "Tarija": "塔里哈", "Iquitos": "伊基托斯",
    "Chiclayo": "奇克拉约", "Piura": "皮乌拉", "Huancayo": "万卡约",
    "Pucallpa": "普卡尔帕", "Ciudad Guayana": "圭亚那城",
    "Maturín": "马图林", "Barcelona": "巴塞罗那", "Cumaná": "库马纳",
}
city_rows = list(csv.DictReader((RAW / "cities_lac.csv").open(encoding="utf-8")))
city_rows.sort(key=lambda r: int(r["population"] or 0), reverse=True)

capitals = {}
for s in states:
    rp = s["geom"].representative_point()
    best = None
    iso2 = ISO2.get(s["country"])
    for r in city_rows:
        if r["country"] != iso2:
            continue
        d = (float(r["lon"]) - rp.x) ** 2 + (float(r["lat"]) - rp.y) ** 2
        if best is None or d < best[0]:
            best = (d, r)
    if best:
        capitals[s["index"]] = best[1]

cities = []
used = set()
for r in city_rows:
    pop = int(r["population"] or 0)
    iso3 = BY_ISO2.get(r["country"])
    if not iso3:
        continue
    candidates = [s for s in states if s["country"] == iso3]
    if not candidates:
        continue
    capital = any(c is r for c in capitals.values())
    if pop < 300_000 and not (capital and pop >= 50_000):
        continue
    lon, lat = float(r["lon"]), float(r["lat"])
    pt = Point(lon, lat)
    st = next((s for s in candidates if s["prep"].contains(pt)), None)
    if st is None:
        st = min(candidates, key=lambda s: s["geom"].distance(pt))
    x, y = to_map(lon, lat)
    ci = grid.cell_at(x, y)
    if not (0 <= ci < N and owner[ci] >= 0):
        continue
    key = r["geonameid"]
    if key in used:
        continue
    used.add(key)
    gdp = st["gdp"] * pop / st["pop"] if st["pop"] else 0
    zh = CITY_ZH.get(r["name"], r["name"])
    footprint = [ci]
    if pop >= 2_000_000:
        c, rr = ci % grid.cols, ci // grid.cols
        for dc, dr in ((1, 0), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1)):
            c2, r2 = c + dc, rr + dr
            if 0 <= c2 < grid.cols and 0 <= r2 < grid.rows:
                j = r2 * grid.cols + c2
                if owner[j] >= 0:
                    footprint.append(j)
    cities.append({
        "id": f"lac-{r['geonameid']}", "name": zh, "full": f"{zh} · {st['zh']}",
        "states": [st["abbr"]], "metro": pop >= 1_000_000,
        "capital": capitals.get(st["index"]) is r,
        "x": round(x, 1), "y": round(y, 1), "cell": ci, "state": st["abbr"],
        "population": pop, "employed": None,
        "yields": {"gold": gdp}, "jobs": {}, "median_income": None,
        "median_rent": None, "home_value": None, "unemployment": None,
        "rent_burden": None, "gdp": gdp, "gdp_year": st["gdp_year"], "growth": None,
        "growth_years": None, "counties": [], "footprint": footprint,
    })
cities.sort(key=lambda c: c["population"], reverse=True)
print("cities", len(cities))

# ── lenses ──────────────────────────────────────────────────────────────────
def ramp(name):
    return {
        "blue": ["#f0f7fc", "#cfe6f4", "#9cc9e4", "#5fa3cd", "#2c6f9e"],
        "green": ["#f3f8e8", "#d6e8b8", "#a9d184", "#75b356", "#3f7f3a"],
        "gold": ["#fdf6e3", "#f3e2b3", "#e6c879", "#cd9f43", "#9a6f21"],
        "purple": ["#f5f0fa", "#e2d4f0", "#c3aade", "#9b74c4", "#6f4a99"],
    }[name]


def lens_values(fn, scale):
    vals = [fn(i) if owner[i] >= 0 else None for i in range(N)]
    nums = [v for v in vals if v is not None and (scale != "log" or v > 0)]
    if not nums:
        return vals, [0, 1]
    lo, hi = float(np.percentile(nums, 2)), float(np.percentile(nums, 98))
    if scale == "log":
        lo = max(lo, 1.0)
        hi = max(hi, lo * 10)
    return vals, [lo, hi]


lenses = []
for lid, group, name, unit, fmt, scale, fn, rp, desc in [
    ("elev", "land", "海拔", "m", "int", "linear", lambda i: elev[i], "green",
     "每个六边形内 ETOPO1 高程样本均值（约 5 km 采样）。"),
    ("gdp", "prosperity", "国家 GDP", "美元", "usd", "log",
     lambda i: states[owner[i]]["gdp"], "gold",
     "Natural Earth 国家 GDP（2019 年，百万美元），按国家铺到六边形。"),
    ("gdp_pc", "prosperity", "人均 GDP", "美元/人", "usd", "log",
     lambda i: (states[owner[i]]["gdp"] / states[owner[i]]["pop"]
                if states[owner[i]]["pop"] else None), "purple",
     "Natural Earth 国家 GDP ÷ 人口。"),
    ("density", "people", "人口密度", "人/km²", "float", "log",
     lambda i: (hex_pop[i] / HEX_AREA if owner[i] >= 0 else None), "blue",
     "六边形人口 ÷ 六边形面积；人口来自 WorldPop 1km 栅格（2020），按国家总量校准。"),
    ("pop", "people", "人口", "人", "int", "log",
     lambda i: (hex_pop[i] if owner[i] >= 0 else None), "blue",
     "WorldPop 1km 人口栅格在六边形内的求和，按一级行政区与国家总量校准。"),
    ("urban", "people", "建成区占比", "%", "pct", "linear",
     lambda i: (pct["developed"][i] / 100 if owner[i] >= 0 else None), "gold",
     "ESA CCI 300m 土地覆盖中城市/建成区在六边形样本中的占比（约 2 km 采样）。"),
]:
    vals, dom = lens_values(fn, scale)
    lenses.append({
        "id": lid, "group": group, "name": name, "icon": f"l-{lid}", "emoji": "•",
        "unit": unit, "format": fmt, "scale": scale,
        "domain": [round(dom[0], 2), round(dom[1], 2)], "ramp": ramp(rp),
        "higher_is": "neutral", "source": "natural_earth",
        "description": desc, "values": [None if v is None else round(v, 2) for v in vals],
    })
lenses_file = {
    "vintage": "国家 2019；WorldPop 2020；ETOPO1",
    "groups": [
        {"id": "people", "name": "人口"}, {"id": "prosperity", "name": "经济"},
        {"id": "land", "name": "自然"},
    ],
    "lenses": lenses,
}

# ── resources ───────────────────────────────────────────────────────────────
fuel_map = {
    "Coal": "coal", "Gas": "gas", "Hydro": "hydro", "Nuclear": "nuclear",
    "Wind": "wind", "Solar": "solar", "Oil": "oil", "Biomass": "biomass",
}
threshold = {"coal": 1000, "gas": 1000, "hydro": 1000, "nuclear": 0,
             "wind": 500, "solar": 500, "oil": 500, "biomass": 200}
items = []
with (RAW / "power_plants.csv").open(newline="", encoding="utf-8") as fh:
    for r in csv.DictReader(fh):
        if r.get("country") not in LAC:
            continue
        fuel = fuel_map.get(r.get("primary_fuel"))
        if not fuel:
            continue
        try:
            cap = float(r.get("capacity_mw") or 0)
            lon, lat = float(r["longitude"]), float(r["latitude"])
        except (TypeError, ValueError):
            continue
        if cap < threshold[fuel]:
            continue
        x, y = to_map(lon, lat)
        ci = grid.cell_at(x, y)
        st = states[owner[ci]] if 0 <= ci < N and owner[ci] >= 0 else None
        items.append({
            "type": fuel, "name": r.get("name") or "Power plant",
            "x": round(x, 1), "y": round(y, 1), "cell": ci,
            "value": round(cap, 1), "detail": f"{cap:.0f} MW · {r.get('commissioning_year') or 'n/a'}",
            "state": st["abbr"] if st else None, "cbsa": None,
        })
type_meta = {
    "coal": ("Coal plant", "#6b6b6b", "⚫", "MW", "Coal-fired plants ≥ 1,000 MW (WRI GPPD)."),
    "gas": ("Gas plant", "#d98c3f", "🔥", "MW", "Gas plants ≥ 1,000 MW (WRI GPPD)."),
    "hydro": ("Hydropower", "#4a8fc0", "💧", "MW", "Hydropower ≥ 1,000 MW (WRI GPPD)."),
    "nuclear": ("Nuclear plant", "#e8d44d", "☢️", "MW", "All nuclear plants in WRI GPPD."),
    "wind": ("Wind farm", "#7fc9a8", "🌬️", "MW", "Wind farms ≥ 500 MW (WRI GPPD)."),
    "solar": ("Solar farm", "#e0b54c", "☀️", "MW", "Solar farms ≥ 500 MW (WRI GPPD)."),
    "oil": ("Oil plant", "#8a5a3a", "🛢️", "MW", "Oil-fired plants ≥ 500 MW (WRI GPPD)."),
    "biomass": ("Biomass plant", "#8fbf4a", "🌱", "MW", "Biomass plants ≥ 200 MW (WRI GPPD)."),
}
types = [
    {"id": k, "name": v[0], "category": "energy", "emoji": v[2], "icon": f"r-{k}",
     "color": v[1], "unit": v[3], "description": v[4], "source": "wri_gppd"}
    for k, v in type_meta.items()
]
summary_national = {}
for k in type_meta:
    rows = [i for i in items if i["type"] == k]
    summary_national[k] = {"count": len(rows), "value": round(sum(i["value"] for i in rows), 1) if rows else 0, "unit": "MW"}
summary_states = defaultdict(dict)
for it in items:
    if not it["state"]:
        continue
    d = summary_states[it["state"]].setdefault(it["type"], {"count": 0, "value": 0, "unit": "MW"})
    d["count"] += 1
    d["value"] += it["value"]
resources = {
    "version": 1, "vintage": "WRI Global Power Plant Database v1.3.0",
    "sources": ["wri_gppd"], "types": types, "items": items,
    "summary": {
        "note": "只统计地图上显示的站点（各类型有容量阈值），不是全国总装机容量。",
        "national": summary_national,
        "states": {k: v for k, v in summary_states.items()},
    },
}

# ── airports ────────────────────────────────────────────────────────────────
airports = []
with (RAW / "airports.csv").open(newline="", encoding="utf-8") as fh:
    for r in csv.DictReader(fh):
        if r.get("iso_country") not in ISO2.values():
            continue
        if r.get("type") not in ("large_airport", "medium_airport"):
            continue
        try:
            lon, lat = float(r["longitude_deg"]), float(r["latitude_deg"])
        except (TypeError, ValueError):
            continue
        x, y = to_map(lon, lat)
        ci = grid.cell_at(x, y)
        st = states[owner[ci]] if 0 <= ci < N and owner[ci] >= 0 else None
        airports.append({
            "id": r.get("ident") or r.get("gps_code") or "",
            "name": r.get("name") or "", "city": r.get("municipality") or "",
            "hub": None, "enplanements": None, "enplanements_prev": None,
            "cargo_lbs": None, "year": None,
            "x": round(x, 1), "y": round(y, 1), "cell": ci,
            "county": None, "cbsa": None, "state": st["abbr"] if st else None,
        })
airports.sort(key=lambda a: (a["name"] or ""))
infrastructure = {
    "version": 1,
    "vintage": {"roads": None, "rail": None, "ports": None, "airports": "OurAirports (large/medium)"},
    "sources": ["ourairports"],
    "rules": {"airports": "拉美与加勒比 33 国境内 OurAirports 大型与中型机场；没有吞吐量数据。"},
    "road_classes": [], "rail_tiers": [], "hubs": {},
    "roads": [], "rail": [], "ports": [], "airports": airports,
}

# ── world / states / nation ─────────────────────────────────────────────────
world = {
    "version": 2,
    "grid": {"radius": HEX_R, "cols": grid.cols, "rows": grid.rows},
    "width": round(width, 1), "height": round(height, 1), "margin": MARGIN_Y,
    "owner": owner, "county": [-1] * N,
    "elev": elev, "elev_max": elev_max, "water": water, "relief": relief,
    "cover": cover, "pct": pct,
    "tables": json.loads((ROOT / "tables.json").read_text()),
    "states": [{"fips": st["abbr"], "abbr": st["abbr"], "name": st["zh"]} for st in states],
    "counties": [],
    "rivers": [r for r in ne_rivers if r["rank"] <= 6],
}

states_out = []
for st in states:
    cell_list = st["cells"]
    if cell_list:
        cx = round(np.mean([cell_xy[c][0] for c in cell_list]), 1)
        cy = round(np.mean([cell_xy[c][1] for c in cell_list]), 1)
    else:
        cx, cy = (round(st["proj_centroid"][0], 1), round(st["proj_centroid"][1], 1))
    states_out.append({
        "fips": st["abbr"], "abbr": st["abbr"], "name": st["zh"],
        "country": st["country"],
        "population": round(st["pop"]), "employed": None,
        "yields": {"gold": st["gdp"]} if st["gdp"] else {},
        "jobs": {}, "median_income": None, "median_rent": None, "home_value": None,
        "unemployment": None, "rent_burden": None,
        "gdp": st["gdp"], "gdp_year": st["gdp_year"], "growth": None,
        "growth_years": None, "ranks": {}, "land": None, "energy": None,
        "label": ({"x": cx, "y": cy, "angle": 0, "size": 60} if cx is not None else None),
    })
for key in ("gold", "population"):
    rows = [(i, s.get("yields", {}).get("gold") if key == "gold" else s.get("population"))
            for i, s in enumerate(states_out)]
    rows = [(i, v) for i, v in rows if v is not None]
    rows.sort(key=lambda t: t[1], reverse=True)
    for rank, (i, _) in enumerate(rows, 1):
        states_out[i]["ranks"][key] = rank

nation_gdp = sum(s["gdp"] for s in states_out if s["gdp"])
nation_pop = sum(s["population"] for s in states_out if s["population"])
nation = {
    "vintage": "国家 2019（Natural Earth）；人口 2019", "year": 2019,
    "gdp_vintage": "2019 年名义 GDP",
    "nation": {
        "population": nation_pop, "employed": None,
        "yields": {"gold": nation_gdp}, "jobs": {},
        "gdp": nation_gdp, "gdp_year": 2019, "growth": None,
    },
    "yields": [{
        "key": "gold", "icon": "y-gold", "emoji": "🪙", "label": "GDP",
        "color": "#e0b54c", "unit": "usd",
        "description": "拉美与加勒比 33 国 GDP 合计（2019 年，Natural Earth）。",
    }],
    "industries": {},
}

sources = [
    {"id": "natural_earth", "title": "Natural Earth 1:110m countries", "publisher": "Natural Earth",
     "homepage": "https://www.naturalearthdata.com/", "license": "Public domain",
     "description": "拉美与加勒比 33 国边界、邻国陆地、湖泊与河流。",
     "used_for": ["国家边界", "水陆边界", "湖泊", "河流"]},
    {"id": "geoboundaries", "title": "geoBoundaries LAC ADM1", "publisher": "geoBoundaries (William & Mary)",
     "homepage": "https://www.geoboundaries.org/", "license": "Public domain / ODbL",
     "description": "33 国一级行政区（州/省/大区/区）；7 个加勒比小国另取 ADM0。",
     "used_for": ["一级行政区边界", "地区归属"]},
    {"id": "etopo", "title": "ETOPO1 global relief", "publisher": "NOAA NCEI (via ERDDAP)",
     "homepage": "https://www.ncei.noaa.gov/products/etopo-global-relief-model",
     "license": "Public domain", "description": "拉美范围约 5 km 采样，用于地形起伏。",
     "used_for": ["地形起伏", "海拔"]},
    {"id": "esa_cci_lc", "title": "ESA CCI Land Cover 300m (2020)",
     "publisher": "ESA Climate Change Initiative", "homepage": "https://www.esa-landcover-cci.org/",
     "license": "Free, attribution required (ESA CCI)",
     "description": "雨林/农田/草原/城市等土地覆盖，降采样到约 2 km。", "used_for": ["土地覆盖"]},
    {"id": "country_stats", "title": "国家人口与 GDP", "publisher": "Natural Earth（2019）",
     "homepage": "https://www.naturalearthdata.com/", "license": "Public domain",
     "description": "拉美 33 国 POP_EST 与 GDP_MD；按 WorldPop 人口分摊到一级行政区；7 个小岛国单独补充。",
     "used_for": ["人口", "国家 GDP"]},
    {"id": "worldpop", "title": "WorldPop 1 km population (2020)", "publisher": "WorldPop",
     "homepage": "https://www.worldpop.org/", "license": "CC BY 4.0",
     "description": "逐国 1 km 人口栅格，按一级行政区与六边形求和。",
     "used_for": ["地区人口", "六边形人口", "人口密度"]},
    {"id": "kontur_pop", "title": "Kontur Population (22 km H3, 2023-11)", "publisher": "Kontur / HDX",
     "homepage": "https://data.humdata.org/dataset/kontur-population-dataset-22km",
     "license": "CC BY", "description": "22 km H3 人口单元，用作区域人口离群检测的基线。",
     "used_for": ["离群检测基线"]},
    {"id": "geonames", "title": "GeoNames cities15000", "publisher": "GeoNames",
     "homepage": "https://www.geonames.org/", "license": "CC BY 4.0",
     "description": "拉美 33 国人口 ≥1.5 万的城市点位；地图取 ≥30 万或一级行政区首府。",
     "used_for": ["城市"]},
    {"id": "wri_gppd", "title": "Global Power Plant Database v1.3.0", "publisher": "World Resources Institute",
     "homepage": "https://datasets.wri.org/dataset/globalpowerplantdatabase", "license": "CC BY 4.0",
     "description": "拉美 33 国电厂点位与装机容量，只绘制达到阈值的站点。", "used_for": ["能源资源"]},
    {"id": "ourairports", "title": "OurAirports", "publisher": "OurAirports",
     "homepage": "https://ourairports.com/data/", "license": "Public domain",
     "description": "拉美 33 国大型与中型机场。", "used_for": ["机场"]},
]

OUT.mkdir(parents=True, exist_ok=True)
for name, obj in (
    ("world", world), ("cities", cities), ("states", states_out),
    ("nation", nation), ("lenses", lenses_file), ("resources", resources),
    ("infrastructure", infrastructure), ("sources", sources),
):
    (OUT / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")))
    print("wrote", name, len(json.dumps(obj)) // 1024, "KB")
print("land cells", sum(1 for o in owner if o >= 0), "states", len(states_out),
      "cities", len(cities), "plants", len(items), "airports", len(airports))

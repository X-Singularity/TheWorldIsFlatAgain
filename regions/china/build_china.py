#!/usr/bin/env python3
"""China prototype builder for the usaciv engine (local sample).

Produces web/data/{world,cities,states,nation,lenses,resources,infrastructure,
sources,counties}.json from open data downloaded into data/raw/:

  * geoBoundaries CHN ADM1 (provinces) / ADM2 (county outlines) — open licences
  * Aliyun DataV areas_v3 prefecture/district outlines (GCJ-02, local prototype)
  * ETOPO1 relief subset via NOAA ERDDAP (public domain)
  * ESA CCI Land Cover 300m (landcover_0p02.npy) — free with attribution
  * Kontur Population 22 km H3 (kontur_pop_r4.gpkg, 2023-11) — CC BY
  * Natural Earth 1:50m countries / lakes / rivers (public domain)
  * Wikipedia tables: province GDP (NBS), province population, prefecture GDP
  * WRI Global Power Plant Database (CC BY 4.0)
  * OurAirports (public domain)

This is a visual prototype: province-level GDP is spread over each province's
hexes, city GDP is the published prefecture figure (2021 vintage), and city
population is GDP ÷ GDP-per-capita. Hex/county population comes from coarse
22 km H3 cells (split across intersecting counties by area), scaled to the
national population total; it is an estimate, not a census.
"""
from __future__ import annotations

import csv
import json
import math
import re
from collections import defaultdict
from pathlib import Path

import sqlite3

import h3
import numpy as np
import pandas as pd
from pypinyin import lazy_pinyin
from shapely.geometry import Point, Polygon, shape
from shapely.ops import transform as shp_transform
from shapely.prepared import prep
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[2]  # repository root
RAW = ROOT / "data" / "raw"
OUT = ROOT / "regions" / "china" / "web" / "data"
R_EARTH = 6371.0088
SQRT3 = math.sqrt(3)
HEX_R = 25.0  # km, 50 km corner to corner
HEX_AREA = 1.5 * SQRT3 * HEX_R * HEX_R  # km²


# ── projection ────────────────────────────────────────────────────────────────
class AlbersCN:
    """Albers equal-area for China: 25°N/47°N, central meridian 105°E."""

    def __init__(self, lat1=25.0, lat2=47.0, lat0=0.0, lon0=105.0):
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
        rho = math.hypot(x, dy)
        theta = math.atan2(x, dy)
        s = (self.c - (rho * self.n / R_EARTH) ** 2) / (2 * self.n)
        return math.degrees(self.lon0 + theta / self.n), math.degrees(math.asin(max(-1.0, min(1.0, s))))


PROJ = AlbersCN()


# ── hex grid (mirrors usaciv core/hexgrid.py) ────────────────────────────────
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


# ── names ─────────────────────────────────────────────────────────────────────
ZH = {
    "Beijing": "北京", "Tianjin": "天津", "Hebei": "河北", "Shanxi": "山西", "Inner Mongolia": "内蒙古",
    "Liaoning": "辽宁", "Jilin": "吉林", "Heilongjiang": "黑龙江", "Shanghai": "上海", "Jiangsu": "江苏",
    "Zhejiang": "浙江", "Anhui": "安徽", "Fujian": "福建", "Jiangxi": "江西", "Shandong": "山东",
    "Henan": "河南", "Hubei": "湖北", "Hunan": "湖南", "Guangdong": "广东", "Guangxi": "广西",
    "Hainan": "海南", "Chongqing": "重庆", "Sichuan": "四川", "Guizhou": "贵州", "Yunnan": "云南",
    "Tibet": "西藏", "Shaanxi": "陕西", "Gansu": "甘肃", "Qinghai": "青海", "Ningxia": "宁夏",
    "Xinjiang": "新疆", "Taiwan": "台湾", "Hong Kong": "香港", "Macau": "澳门",
}
ABBR = {
    "Beijing": "BJ", "Tianjin": "TJ", "Hebei": "HE", "Shanxi": "SX", "Inner Mongolia": "NM",
    "Liaoning": "LN", "Jilin": "JL", "Heilongjiang": "HL", "Shanghai": "SH", "Jiangsu": "JS",
    "Zhejiang": "ZJ", "Anhui": "AH", "Fujian": "FJ", "Jiangxi": "JX", "Shandong": "SD",
    "Henan": "HA", "Hubei": "HB", "Hunan": "HN", "Guangdong": "GD", "Guangxi": "GX",
    "Hainan": "HI", "Chongqing": "CQ", "Sichuan": "SC", "Guizhou": "GZ", "Yunnan": "YN",
    "Tibet": "XZ", "Shaanxi": "SN", "Gansu": "GS", "Qinghai": "QH", "Ningxia": "NX",
    "Xinjiang": "XJ", "Taiwan": "TW", "Hong Kong": "HK", "Macau": "MO",
}
FIX_NAME = {
    "Guangzhou Province": "Guangdong",
    "Ningxia Ningxia Hui Autonomous Region": "Ningxia",
    "Hong Kong Special Administrative Region": "Hong Kong",
    "Macau Special Administrative Region": "Macau",
}


def canon(name: str) -> str:
    n = re.sub(r"\[[^\]]*\]", "", (name or "")).strip()
    n = FIX_NAME.get(n, n)
    for suffix in (" Province", " Municipality", " Autonomous Region"):
        if n.endswith(suffix):
            n = n[: -len(suffix)]
    for suffix in (" Zhuang", " Uyghur", " Hui"):
        if n.endswith(suffix):
            n = n[: -len(suffix)]
    return n


def norm_key(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


# ── load boundaries ──────────────────────────────────────────────────────────
adm1 = json.loads((RAW / "chn-adm1.geojson").read_text())
adm2 = json.loads((RAW / "chn-adm2.geojson").read_text())

states = []
state_by_name = {}
for i, f in enumerate(adm1["features"]):
    name = canon(f["properties"]["shapeName"])
    geom = shape(f["geometry"])
    if not geom.is_valid:
        geom = geom.buffer(0)
    st = {
        "index": i, "name": name, "zh": ZH.get(name, name), "abbr": ABBR.get(name, name[:2].upper()),
        "geom": geom, "prep": prep(geom), "cells": [],
    }
    states.append(st)
    state_by_name[name] = st

# counties (ADM2, county-level outlines; also used to locate prefecture seats)
county_geoms, county_names, county_state = [], [], []
for f in adm2["features"]:
    g = shape(f["geometry"])
    if not g.is_valid:
        g = g.buffer(0)
    county_geoms.append(g)
    county_names.append(f["properties"].get("shapeName") or "")
county_tree = STRtree(county_geoms)
county_deg_area = [g.area for g in county_geoms]  # ranking only: prefer smaller overlaps
muni_county_indices = set()
# Municipalities: DataV districts have better boundaries + Chinese names than the
# overlapping ADM2 units, so use them for BJ/TJ/SH/CQ cells.
for adcode, ab in (("110000", "BJ"), ("120000", "TJ"), ("310000", "SH"), ("500000", "CQ")):
    dv_path = RAW / "datav" / f"{adcode}.json"
    if not dv_path.exists():
        continue
    dv = json.loads(dv_path.read_text())
    for f in dv.get("features", []):
        prop = f.get("properties") or {}
        if prop.get("level") != "district":
            continue
        g = shape(f["geometry"])
        if not g.is_valid:
            g = g.buffer(0)
        county_geoms.append(g)
        county_names.append(prop.get("name") or "?")
        county_deg_area.append(g.area)
        muni_county_indices.add(len(county_geoms) - 1)
county_tree = STRtree(county_geoms)


def prov_for_geom(g):
    """Province index for a county polygon (used when it has no hex cell of its own)."""
    pt = g.representative_point()
    for i, st in enumerate(states):
        if st["prep"].contains(pt):
            return i
    return min(range(len(states)), key=lambda i: states[i]["geom"].distance(pt))


county_prov = [prov_for_geom(g) for g in county_geoms]
county_seat = defaultdict(list)
for idx, nm in enumerate(county_names):
    county_seat[norm_key(nm)].append(idx)

# ── projection extent & grid ─────────────────────────────────────────────────
minx, miny, maxx, maxy = project_geom_bounds([st["geom"] for st in states])
MARGIN = 120.0
width = maxx - minx + 2 * MARGIN
height = maxy - miny + 2 * MARGIN


def to_map(lon, lat):
    x, y = PROJ(lon, lat)
    return x - minx + MARGIN, maxy - y + MARGIN


def from_map(x, y):
    return PROJ.inverse(x + minx - MARGIN, maxy + MARGIN - y)


grid = Grid(HEX_R, math.ceil(width / (SQRT3 * HEX_R)) + 1, math.ceil(height / (1.5 * HEX_R)) + 1)
print("grid", grid.cols, "x", grid.rows, "=", grid.size, "cells", f"{width:.0f}x{height:.0f} km")

# ── terrain samples ──────────────────────────────────────────────────────────
samples = []
for band in ("etopo_s", "etopo_m2", "etopo_n"):
    for r in csv.reader((RAW / f"{band}.csv").open()):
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


# ── natural earth: foreign land, lakes, rivers ───────────────────────────────
ne_countries = [shape(f["geometry"]) for f in json.loads((RAW / "ne_countries.geojson").read_text())["features"]]
ne_countries = [g if g.is_valid else g.buffer(0) for g in ne_countries]
country_tree = STRtree(ne_countries)
ne_lakes = [shape(f["geometry"]) for f in json.loads((RAW / "ne_lakes.geojson").read_text())["features"]]
ne_lakes = [g if g.is_valid else g.buffer(0) for g in ne_lakes]
lake_tree = STRtree(ne_lakes)

LC_GRID = None
lc_path = RAW / "landcover_0p02.npy"
if lc_path.exists():
    LC_GRID = np.load(lc_path)
    print("landcover", LC_GRID.shape)

LC_GROUP = {
    10: "crop", 11: "crop", 12: "crop", 20: "crop", 30: "crop", 40: "crop",
    50: "forest", 60: "forest", 61: "forest", 62: "forest", 70: "forest", 71: "forest",
    72: "forest", 80: "forest", 81: "forest", 82: "forest", 90: "forest",
    100: "shrub", 110: "grass", 120: "shrub", 121: "shrub", 122: "shrub",
    130: "grass", 140: "grass", 150: "grass", 151: "shrub", 152: "shrub", 153: "grass",
    160: "wetland", 170: "wetland", 180: "wetland", 190: "urban",
    200: "barren", 201: "barren", 202: "barren", 210: "water", 220: "ice",
}
LC_EVERGREEN = {50, 70, 71, 72}
LC_DECIDUOUS = {60, 61, 62, 80, 81, 82}


def lc_at(lon, lat):
    if LC_GRID is None:
        return 0
    col = int(round((lon - 70.0) / 0.02))
    row = int(round((55.0 - lat) / 0.02))
    if 0 <= row < LC_GRID.shape[0] and 0 <= col < LC_GRID.shape[1]:
        return int(LC_GRID[row, col])
    return 0


ne_rivers = []
for f in json.loads((RAW / "ne_rivers.geojson").read_text())["features"]:
    p = f["properties"]
    g = shape(f["geometry"])
    if g.geom_type == "MultiLineString":
        lines = list(g.geoms)
    elif g.geom_type == "LineString":
        lines = [g]
    else:
        continue
    for ln in lines:
        xs = [c[0] for c in ln.coords]
        ys = [c[1] for c in ln.coords]
        if max(xs) < 70 or min(xs) > 140 or max(ys) < 15 or min(ys) > 55:
            continue
        pts = []
        for lon, lat in ln.coords:
            x, y = to_map(lon, lat)
            pts.extend([round(x, 1), round(y, 1)])
        ne_rivers.append({"name": p.get("name"), "rank": p.get("scalerank", 10), "pts": pts})

# ── ownership, water, county lookup ─────────────────────────────────────────
N = grid.size
owner = [-1] * N
water = [1] * N
elev = [0] * N
elev_max = [0] * N
relief = [0] * N
county = [-1] * N
cover = [0] * N
pct = {k: [0] * N for k in ("forest", "crop", "pasture", "grass", "shrub", "wetland", "developed")}
cell_xy = [None] * N
cell_ll = [None] * N
land_cells = defaultdict(list)

for row in range(grid.rows):
    for col in range(grid.cols):
        ci = row * grid.cols + col
        x, y = grid.center(col, row)
        lon, lat = from_map(x, y)
        cell_xy[ci] = (x, y)
        cell_ll[ci] = (lon, lat)
        pt = Point(lon, lat)
        st = None
        for s in states:
            if s["prep"].contains(pt):
                st = s
                break
        in_lake = any(ne_lakes[j].contains(pt) for j in lake_tree.query(pt))
        vals = terrain_at(lon, lat)
        land_vals = [v for v in vals if v >= -100]
        if st is not None:
            owner[ci] = st["index"]
            st["cells"].append(ci)
            land_cells[st["index"]].append(ci)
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
            if LC_GRID is not None:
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
            # county lookup
            hits = [j for j in county_tree.query(pt) if county_geoms[j].contains(pt)]
            if st["abbr"] in ("BJ", "TJ", "SH", "CQ"):
                mhits = [j for j in hits if j in muni_county_indices]
                if mhits:
                    hits = mhits
            # A cell belongs to the province its centre is in; don't let a
            # border-crossing ADM2 polygon in the next province claim it.
            hits = [j for j in hits if county_prov[j] == st["index"]]
            if hits:
                county[ci] = min(hits, key=lambda j: county_deg_area[j])
        else:
            foreign = any(ne_countries[j].contains(pt) for j in country_tree.query(pt))
            if foreign:
                owner[ci] = -2
                water[ci] = 0
                if land_vals:
                    elev[ci] = int(round(np.mean(land_vals)))
            else:
                water[ci] = 3 if in_lake else 1
                if vals:
                    depth = [v for v in vals if v <= 0] or vals
                    elev[ci] = int(round(np.mean(depth)))

# coast: sea next to land (or shallow)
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

# ── statistics ───────────────────────────────────────────────────────────────
def flat_cols(df):
    df.columns = [c[0] if isinstance(c, tuple) else c for c in df.columns]
    return df


gdp_t = flat_cols(pd.read_html(RAW / "wiki-gdp.html")[3])
pop_t = flat_cols(pd.read_html(RAW / "wiki-pop.html")[2])
pref_t = flat_cols(pd.read_html(RAW / "wiki-prefecture-gdp.html")[0])

gdp_by = {}
for _, r in gdp_t.iterrows():
    nm = canon(str(r["year"]).split("[")[0])
    try:
        gdp_by[nm] = (float(str(r["2024(r)"]).replace(",", "")) * 1e6, float(str(r["2023"]).replace(",", "")) * 1e6)
    except (TypeError, ValueError):
        pass
pop_by = {}
for _, r in pop_t.iterrows():
    nm = canon(str(r["Division"]))
    try:
        pop_by[nm] = int(float(str(r["Total"]).replace(",", "")))
    except (TypeError, ValueError):
        pass

for st in states:
    gdp, gdp_prev = gdp_by.get(st["name"], (None, None))
    pop = pop_by.get(st["name"])
    st.update(gdp=gdp, gdp_prev=gdp_prev, pop=pop)


# DataV prefecture outlines/centres (used to place and draw prefecture cities).
DATAV_ZH_PROV = {
    "北京市": "Beijing", "天津市": "Tianjin", "河北省": "Hebei", "山西省": "Shanxi",
    "内蒙古自治区": "Inner Mongolia", "辽宁省": "Liaoning", "吉林省": "Jilin", "黑龙江省": "Heilongjiang",
    "上海市": "Shanghai", "江苏省": "Jiangsu", "浙江省": "Zhejiang", "安徽省": "Anhui", "福建省": "Fujian",
    "江西省": "Jiangxi", "山东省": "Shandong", "河南省": "Henan", "湖北省": "Hubei", "湖南省": "Hunan",
    "广东省": "Guangdong", "广西壮族自治区": "Guangxi", "海南省": "Hainan", "重庆市": "Chongqing",
    "四川省": "Sichuan", "贵州省": "Guizhou", "云南省": "Yunnan", "西藏自治区": "Tibet", "陕西省": "Shaanxi",
    "甘肃省": "Gansu", "青海省": "Qinghai", "宁夏回族自治区": "Ningxia", "新疆维吾尔自治区": "Xinjiang",
    "台湾省": "Taiwan", "香港特别行政区": "Hong Kong", "澳门特别行政区": "Macau",
}


def pinyin_key(name_zh: str) -> str:
    s = name_zh
    for suffix in ("特别行政区", "维吾尔自治区", "壮族自治区", "回族自治区", "自治区", "自治州", "地区", "林区", "市", "盟", "省"):
        s = s.replace(suffix, "")
    return norm_key("".join(lazy_pinyin(s)))


prefectures = []
prov_dv = json.loads((RAW / "datav-provinces.json").read_text())
for pf in prov_dv.get("features", []):
    prop = pf.get("properties") or {}
    zh = prop.get("name") or ""
    en = DATAV_ZH_PROV.get(zh)
    st = state_by_name.get(en) if en else None
    if not st:
        continue
    adcode = str(prop.get("adcode") or "")
    municipality = adcode in ("110000", "120000", "310000", "500000", "810000", "820000", "710000")
    feats = []
    if municipality:
        feats.append((zh, pf.get("geometry"), prop.get("center")))
    else:
        path = RAW / "datav" / f"{adcode}.json"
        if path.exists():
            dv = json.loads(path.read_text())
            for f in dv.get("features", []):
                fp = f.get("properties") or {}
                if fp.get("level") != "city":
                    continue
                feats.append((fp.get("name") or "", f.get("geometry"), fp.get("center")))
    for name_zh, gj, center in feats:
        if not gj:
            continue
        g = shape(gj)
        if not g.is_valid:
            g = g.buffer(0)
        prefectures.append({
            "prov": st["abbr"], "name_zh": name_zh, "geom": g,
            "center": center, "py": pinyin_key(name_zh),
        })

pref_by_prov = defaultdict(list)
pref_by_py = defaultdict(list)
for pf in prefectures:
    pref_by_prov[(pf["prov"], pf["py"])].append(pf)
    pref_by_py[pf["py"]].append(pf)

CITY_ALIASES = {
    "hohhot": "huhehaote", "harbin": "haerbin", "qiqihar": "qiqihaer", "urumqi": "wulumuqi", "lhasa": "lasa", "shigatse": "rikaze",
    "chamdo": "changdu", "nagqu": "naqu", "ngari": "ali", "nyingchi": "linzhi",
    "ordos": "eerduosi", "hulunbuir": "hulunbeier", "xilingol": "xilinguole",
    "bayannur": "bayannaoer", "ulanqab": "wulanchabu", "hinggan": "xingan", "alxa": "alashan",
    "hongkong": "xianggang", "macau": "aomen", "taiwan": "taiwan",
    "golog": "guoluo", "luliang": "lvliang", "lliang": "lvliang", "garz": "ganzi", "garze": "ganzi",
    "ngawa": "aba", "dqn": "diqing", "deqen": "diqing", "ili": "yili",
}

# ── population: Kontur global 22 km H3 cells → our hexes ─────────────────────
hex_pop = [0.0] * N
county_pop_h3 = [0.0] * len(county_geoms)
kontur_path = RAW / "kontur_pop_r4.gpkg"
if kontur_path.exists():
    conn = sqlite3.connect(kontur_path)
    for h3id, pop in conn.execute("select h3, population from population where population > 0"):
        try:
            lat, lon = h3.cell_to_latlng(h3id)
        except Exception:
            continue
        x, y = to_map(lon, lat)
        ci = grid.cell_at(x, y)
        if not (0 <= ci < N and owner[ci] >= 0):
            continue
        pop = float(pop)
        hex_pop[ci] += pop
        abbr = states[owner[ci]]["abbr"]
        # The 22 km H3 cell covers several counties: split its people by the
        # area each one takes inside the cell.
        try:
            boundary = h3.cell_to_boundary(h3id)
            cell_poly = Polygon([(lo, la) for la, lo in boundary])
            hits = list(county_tree.query(cell_poly))
        except Exception:
            hits = []
        if abbr in ("BJ", "TJ", "SH", "CQ"):
            mhits = [j for j in hits if j in muni_county_indices]
            if mhits:
                hits = mhits
        weights = []
        for j in hits:
            # 22 km cells straddle provincial borders; keep each cell's people in
            # the province its centre belongs to, else neighbours double-count.
            if county_prov[j] != owner[ci]:
                continue
            try:
                a = county_geoms[j].intersection(cell_poly).area
            except Exception:
                a = 0.0
            if a > 0:
                weights.append((j, a))
        total_w = sum(w for _, w in weights)
        if total_w:
            for j, w in weights:
                county_pop_h3[j] += pop * w / total_w
    conn.close()
    # 22 km cells near borders pull people across provincial lines. Scale each
    # province separately to its published total so the map reconciles.
    prov_hex = [0.0] * len(states)
    for ci, p in enumerate(hex_pop):
        if p:
            prov_hex[owner[ci]] += p
    prov_scale = []
    for i, st in enumerate(states):
        target = st.get("pop") or 0
        if not target:
            prov_scale.append(0.0)  # e.g. Taiwan has no published population here
        else:
            prov_scale.append((target / prov_hex[i]) if prov_hex[i] else 1.0)
    hex_pop = [p * prov_scale[owner[i]] for i, p in enumerate(hex_pop)]
    county_pop_h3 = [p * prov_scale[county_prov[j]] for j, p in enumerate(county_pop_h3)]
    print("county alloc", int(sum(county_pop_h3)), "of hex", int(sum(hex_pop)),
          "cells with pop", sum(1 for p in hex_pop if p > 0),
          "prov scale", round(min(prov_scale), 3), "-", round(max(prov_scale), 3))
    print("kontur population", int(sum(hex_pop)),
          "target", int(sum(st["pop"] for st in states if st.get("pop"))))

# ── county aggregates (real land cover/terrain; population is a proxy) ──────
def area_km2(g):
    def f(xs, ys, z=None):
        pts = [PROJ(x, y) for x, y in zip(xs, ys)]
        return [q[0] for q in pts], [q[1] for q in pts]
    return abs(shp_transform(f, g).area)


county_cells = defaultdict(list)
for ci, c in enumerate(county):
    if c >= 0:
        county_cells[c].append(ci)


def mean_of(vals):
    return float(np.mean(vals)) if vals else None


county_stats = []
for cidx in sorted(set(county_cells) | {i for i, p in enumerate(county_pop_h3) if p > 0}):
    cells = county_cells.get(cidx, [])
    owned = [owner[c] for c in cells if owner[c] >= 0]
    if cells and not owned:
        continue
    prov = county_prov[cidx]
    urban = mean_of([pct["developed"][c] / 100 for c in cells]) if cells else None
    forest = mean_of([pct["forest"][c] / 100 for c in cells]) if cells else None
    crop = mean_of([pct["crop"][c] / 100 for c in cells]) if cells else None
    grass = mean_of([pct["grass"][c] / 100 for c in cells]) if cells else None
    elev_m = mean_of([elev[c] for c in cells]) if cells else None
    try:
        area = area_km2(county_geoms[cidx])
    except Exception:
        area = None
    pop = county_pop_h3[cidx]
    county_stats.append({
        "idx": cidx, "name": county_names[cidx] or "?", "prov": prov, "cells": cells,
        "land_km2": area, "urban": urban, "forest": forest, "crop": crop,
        "grass": grass, "elev": elev_m, "population": int(round(pop)),
        "density": (pop / area) if area else None,
    })

county_pop = [None] * len(county_names)
county_density = [None] * len(county_names)
county_urban = [None] * len(county_names)
county_elev = [None] * len(county_names)
for cs in county_stats:
    i = cs["idx"]
    county_pop[i] = cs["population"]
    county_density[i] = cs["density"]
    county_urban[i] = cs["urban"]
    county_elev[i] = cs["elev"]

# cities from the prefecture table
cities = []
aliases = {
    "hohhot": "huhehaoteshi", "urumqi": "wulumuqishi", "lhasa": "lasashi", "xian": "xianshi",
    "harbin": "haerbinshi", "changchun": "changchunshi", "guangzhou": "guangzhoushi",
}
used_cells = {}
unmatched_cities = []
for _, r in pref_t.iterrows():
    raw_name = str(r["Name"]).replace("*", "").split(",")[0].strip()
    prov = canon(str(r["Province"]))
    st = state_by_name.get(prov)
    if not st or raw_name.lower() == "nan":
        continue
    try:
        gdp_b = float(str(r["GDP (billion CN¥)"]).replace(",", ""))
        pc = float(str(r["GDP per capita (CN¥)"]).replace(",", ""))
    except (TypeError, ValueError):
        continue
    if gdp_b <= 0 or pc <= 0:
        continue
    key = norm_key(raw_name)
    pkey = CITY_ALIASES.get(key, key)
    pref = (pref_by_prov.get((st["abbr"], pkey)) or [(None,)])[0] if pref_by_prov.get((st["abbr"], pkey)) else None
    if pref is None:
        hits = pref_by_py.get(pkey) or []
        pref = next((h for h in hits if h["prov"] == st["abbr"]), None)
    if pref is None:
        pref = next((pf for pf in prefectures
                     if pf["prov"] == st["abbr"] and pf["py"].startswith(pkey)), None)
    if pref is not None:
        geom = pref["geom"]
        center = pref.get("center")
        if center:
            x, y = to_map(center[0], center[1])
        else:
            rep = geom.representative_point()
            x, y = to_map(rep.x, rep.y)
        display = pref["name_zh"] or raw_name
        full = f"{display} · {st['zh']}"
    else:
        cand = aliases.get(key) or (key + "shi")
        idxs = county_seat.get(cand) or county_seat.get(key) or []
        if not idxs:
            # fall back to a district whose name starts with the city name
            idxs = [i for i, nm in enumerate(county_names) if norm_key(nm).startswith(key) and norm_key(nm).endswith("shi")]
        if not idxs:
            unmatched_cities.append((raw_name, st["zh"]))
            continue
        geom = county_geoms[idxs[0]]
        rep = geom.representative_point()
        x, y = to_map(rep.x, rep.y)
        display = raw_name
        full = f"{raw_name} · {st['zh']}"
    ci = grid.cell_at(x, y)
    if ci < 0:
        continue
    pop = int(gdp_b * 1e9 / pc)
    gdp = gdp_b * 1e9
    city = {
        "id": f"cn{len(cities):04d}", "name": display, "full": full,
        "states": [st["abbr"]], "metro": True, "capital": key == "beijing",
        "x": round(x, 1), "y": round(y, 1), "cell": ci, "state": st["abbr"],
        "population": pop, "employed": None,
        "yields": {"gold": gdp}, "jobs": {},
        "median_income": None, "median_rent": None, "home_value": None,
        "unemployment": None, "rent_burden": None,
        "gdp": gdp, "gdp_year": 2021, "growth": None, "growth_years": None,
        "counties": [], "footprint": [], "pop_series": None, "ranks": {}, "peers": [],
    }
    # footprint: hexes whose centre lies in the city's district polygon
    prep_g = prep(geom)
    b = geom.bounds
    for row in range(grid.rows):
        for col in range(grid.cols):
            cci = row * grid.cols + col
            if owner[cci] < 0:
                continue
            lon, lat = cell_ll[cci]
            if not (b[0] <= lon <= b[2] and b[1] <= lat <= b[3]):
                continue
            if prep_g.contains(Point(lon, lat)):
                city["footprint"].append(cci)
    if not city["footprint"]:
        city["footprint"] = [ci]
    city["counties"] = sorted({str(county[c]) for c in city["footprint"] if county[c] >= 0})
    cities.append(city)

# Municipalities are provincial-level in the GDP table; add them as cities.
for ab in ("BJ", "TJ", "SH", "CQ"):
    st = next((x for x in states if x["abbr"] == ab), None)
    if not st or not st.get("gdp") or not st.get("pop"):
        continue
    pref = next((pf for pf in prefectures if pf["prov"] == ab and pf["name_zh"].endswith("市")), None)
    if not pref:
        continue
    center = pref.get("center")
    if center:
        x, y = to_map(center[0], center[1])
    else:
        rep = pref["geom"].representative_point()
        x, y = to_map(rep.x, rep.y)
    ci = grid.cell_at(x, y)
    if ci < 0:
        continue
    cities.append({
        "id": f"cnm{ab.lower()}", "name": pref["name_zh"], "full": f"{pref['name_zh']} · {st['zh']}",
        "states": [ab], "metro": True, "capital": ab == "BJ",
        "x": round(x, 1), "y": round(y, 1), "cell": ci, "state": ab,
        "population": st["pop"], "employed": None,
        "yields": {"gold": st["gdp"]}, "jobs": {},
        "median_income": None, "median_rent": None, "home_value": None,
        "unemployment": None, "rent_burden": None,
        "gdp": st["gdp"], "gdp_year": 2024, "growth": None, "growth_years": None,
        "counties": sorted({str(county[c]) for c in st["cells"] if county[c] >= 0}),
        "footprint": list(st["cells"]) or [ci], "pop_series": None,
        "ranks": {}, "peers": [],
    })

cities.sort(key=lambda c: c["population"] or 0, reverse=True)
# ranks & peers
for key in ("population", "gdp"):
    order = sorted([c for c in cities if c.get(key)], key=lambda c: c[key], reverse=True)
    for i, c in enumerate(order, 1):
        c["ranks"][key] = i
    for c in cities:
        if key in c["ranks"]:
            c["ranks"][key + "_per_capita"] = None
for c in cities:
    c["ranks"]["gdp_per_capita"] = None
    if c["gdp"] and c["population"]:
        c["ranks"]["gdp_per_capita"] = None
for c in cities:
    peers = sorted(
        (o for o in cities if o is not c and o["population"] and c["population"]),
        key=lambda o: abs(math.log(o["population"] / c["population"])),
    )[:5]
    c["peers"] = [o["id"] for o in peers]

print("cities matched:", len(cities), "of", len(pref_t))

# ── resources: power plants ─────────────────────────────────────────────────
fuel_map = {
    "Coal": "coal", "Gas": "gas", "Hydro": "hydro", "Nuclear": "nuclear",
    "Wind": "wind", "Solar": "solar", "Oil": "oil", "Biomass": "biomass",
}
threshold = {"coal": 1000, "gas": 1000, "hydro": 1000, "nuclear": 0, "wind": 500, "solar": 500, "oil": 500, "biomass": 200}
items = []
with (RAW / "power_plants.csv").open(newline="", encoding="utf-8") as fh:
    for r in csv.DictReader(fh):
        if r.get("country") != "CHN":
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

# ── airports (infrastructure.json) ──────────────────────────────────────────
airports = []
with (RAW / "airports.csv").open(newline="", encoding="utf-8") as fh:
    for r in csv.DictReader(fh):
        if r.get("iso_country") != "CN":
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
    "rules": {"airports": "中国境内 OurAirports 大型与中型机场；没有吞吐量数据。"},
    "road_classes": [], "rail_tiers": [], "hubs": {},
    "roads": [], "rail": [], "ports": [], "airports": airports,
}

# ── lenses ───────────────────────────────────────────────────────────────────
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
        # log(0) is -inf: keep the domain strictly positive so the ramp stays finite.
        lo = max(lo, 1.0)
        hi = max(hi, lo * 10)
    return vals, [lo, hi]


lenses = []
for lid, group, name, unit, fmt, scale, fn, rp, desc in [
    ("elev", "land", "海拔", "m", "int", "linear", lambda i: elev[i], "green",
     "每个六边形内 ETOPO1 高程样本均值（约 37 km 采样）。"),
    ("gdp", "prosperity", "省级 GDP", "元", "usd", "log",
     lambda i: states[owner[i]]["gdp"], "gold",
     "省级 2024 年地区生产总值（国家统计局口径），按省铺到所有六边形；非县级数据。"),
    ("gdp_pc", "prosperity", "人均 GDP", "元/人", "usd", "log",
     lambda i: (states[owner[i]]["gdp"] / states[owner[i]]["pop"]
                if states[owner[i]]["gdp"] and states[owner[i]]["pop"] else None), "purple",
     "省级 2024 年 GDP ÷ 省级常住人口，按省铺到所有六边形。"),
    ("density", "people", "人口密度", "人/km²", "float", "log",
     lambda i: (hex_pop[i] / HEX_AREA if owner[i] >= 0 else None), "blue",
     "六边形人口 ÷ 六边形面积；人口来自 Kontur 全球 22km H3 单元（2023-11）汇总。"),
    ("pop", "people", "人口", "人", "int", "log",
     lambda i: (hex_pop[i] if owner[i] >= 0 else None), "blue",
     "Kontur 22km H3 人口单元按中心落到六边形后求和（2023-11）。"),
    ("urban", "people", "建成区占比", "%", "pct", "linear",
     lambda i: (pct["developed"][i] / 100 if owner[i] >= 0 else None), "gold",
     "ESA CCI 300m 土地覆盖中城市/建成区在六边形样本中的占比（约 2 km 采样）。"),
    ("county_pop", "people", "县级人口", "人", "int", "log",
     lambda i: (county_pop[county[i]] if owner[i] >= 0 and county[i] >= 0 else None), "purple",
     "区内六边形人口之和；人口来自 Kontur 22km H3 单元（2023-11）。"),
]:
    vals, dom = lens_values(fn, scale)
    lenses.append({
        "id": lid, "group": group, "name": name, "icon": f"l-{lid}", "emoji": "•",
        "unit": unit, "format": fmt, "scale": scale,
        "domain": [round(dom[0], 2), round(dom[1], 2)], "ramp": ramp(rp),
        "higher_is": "neutral", "source": "nbs_province",
        "description": desc, "values": [None if v is None else round(v, 2) for v in vals],
    })
lenses_file = {
    "vintage": "省级 2024；ETOPO1",
    "groups": [
        {"id": "people", "name": "人口"}, {"id": "prosperity", "name": "经济"},
        {"id": "land", "name": "自然"},
    ],
    "lenses": lenses,
}

# ── world / states / nation ──────────────────────────────────────────────────
world = {
    "version": 2,
    "grid": {"radius": HEX_R, "cols": grid.cols, "rows": grid.rows},
    "width": round(width, 1), "height": round(height, 1), "margin": MARGIN,
    "owner": owner, "county": county,
    "elev": elev, "elev_max": elev_max, "water": water, "relief": relief,
    "cover": cover, "pct": pct,
    "tables": json.loads((ROOT / "tables.json").read_text()),
    "states": [{"fips": st["abbr"], "abbr": st["abbr"], "name": st["zh"]} for st in states],
    "counties": [{"geoid": str(i), "name": county_names[i] or "?"} for i in range(len(county_names))],
    "rivers": [r for r in ne_rivers if r["rank"] <= 6],
}

states_out = []
for st in states:
    gdp = st["gdp"]
    pop = st["pop"]
    growth = (gdp / st["gdp_prev"] - 1) if gdp and st["gdp_prev"] else None
    cell_list = st["cells"]
    cx = round(np.mean([cell_xy[c][0] for c in cell_list]), 1) if cell_list else None
    cy = round(np.mean([cell_xy[c][1] for c in cell_list]), 1) if cell_list else None
    states_out.append({
        "fips": st["abbr"], "abbr": st["abbr"], "name": st["zh"],
        "population": pop, "employed": None,
        "yields": {"gold": gdp} if gdp else {},
        "jobs": {}, "median_income": None, "median_rent": None, "home_value": None,
        "unemployment": None, "rent_burden": None,
        "gdp": gdp, "gdp_year": 2024, "growth": growth,
        "growth_years": [2023, 2024] if growth is not None else None,
        "ranks": {}, "land": None, "energy": None,
        "label": ({"x": cx, "y": cy, "angle": 0, "size": 60} if cx is not None else None),
    })
# state ranks (gold, population)
for key in ("gold", "population"):
    rows = [(i, s.get("yields", {}).get("gold") if key == "gold" else s.get("population"))
            for i, s in enumerate(states_out)]
    rows = [(i, v) for i, v in rows if v is not None]
    rows.sort(key=lambda t: t[1], reverse=True)
    for rank, (i, _) in enumerate(rows, 1):
        states_out[i]["ranks"][key] = rank

nation_gdp = sum(st["gdp"] for st in states if st["gdp"])
nation_prev = sum(st["gdp_prev"] for st in states if st["gdp_prev"])
nation_pop = sum(st["pop"] for st in states if st["pop"])
nation = {
    "vintage": "省级 2024（国家统计局口径）", "year": 2024,
    "gdp_vintage": "2024 年地区生产总值",
    "nation": {
        "population": nation_pop, "employed": None,
        "yields": {"gold": nation_gdp}, "jobs": {},
        "gdp": nation_gdp, "gdp_year": 2024,
        "growth": (nation_gdp / nation_prev - 1) if nation_prev else None,
    },
    "yields": [{
        "key": "gold", "icon": "y-gold", "emoji": "🪙", "label": "GDP",
        "color": "#e0b54c", "unit": "usd",
        "description": "省级 2024 年地区生产总值（人民币，国家统计局口径）。",
    }],
    "industries": {},
}

# ── sources.json ────────────────────────────────────────────────────────────
sources = [
    {"id": "geoboundaries", "title": "geoBoundaries CHN ADM1/ADM2", "publisher": "geoBoundaries (William & Mary)",
     "homepage": "https://www.geoboundaries.org/", "license": "Public domain / PDDL 1.0",
     "description": "省界与县级边界；ADM1 用于省份归属，ADM2 用于定位地级市驻地。",
     "used_for": ["省界归属", "地级市驻地"]},
    {"id": "etopo", "title": "ETOPO1 global relief", "publisher": "NOAA NCEI (via ERDDAP)",
     "homepage": "https://www.ncei.noaa.gov/products/etopo-global-relief-model", "license": "Public domain",
     "description": "高程与海洋深度；中国范围按约 37 km 采样，用于地形起伏。",
     "used_for": ["地形起伏"]},
    {"id": "natural_earth", "title": "Natural Earth 1:50m", "publisher": "Natural Earth",
     "homepage": "https://www.naturalearthdata.com/", "license": "Public domain",
     "description": "邻国陆地、湖泊与主要河流。", "used_for": ["水陆边界", "湖泊", "河流"]},
    {"id": "nbs_province", "title": "省级 GDP 与人口", "publisher": "国家统计局 / 各省统计公报（Wikipedia 汇编）",
     "homepage": "https://en.wikipedia.org/wiki/List_of_Chinese_administrative_divisions_by_GDP",
     "license": "CC BY-SA（Wikipedia 汇编）；原始数据为公开统计",
     "description": "2024 年省级 GDP 与常住人口；GDP 以人民币计，按省铺到六边形。",
     "used_for": ["省级经济镜头", "GDP 产出"]},
    {"id": "prefecture_gdp", "title": "地级市 GDP", "publisher": "各市统计年鉴（Wikipedia 汇编，2021）",
     "homepage": "https://en.wikipedia.org/wiki/List_of_prefecture-level_divisions_of_China_by_GDP",
     "license": "CC BY-SA（Wikipedia 汇编）；原始数据为公开统计",
     "description": "331 个地级市 2021 年 GDP 与人均 GDP；人口由两者推算。",
     "used_for": ["城市 GDP", "人口"]},
    {"id": "kontur_pop", "title": "Kontur Population (22 km H3, 2023-11)", "publisher": "Kontur / HDX",
     "homepage": "https://data.humdata.org/dataset/kontur-population", "license": "HDX terms / attribution",
     "description": "全球 22km H3 人口单元；按中心落到本项目六边形后求和得到六边形/县级人口。",
     "used_for": ["六边形人口", "县级人口", "人口密度"]},
    {"id": "esa_cci_lc", "title": "ESA CCI Land Cover 300m (2020)", "publisher": "ESA Climate Change Initiative",
     "homepage": "https://www.esa-landcover-cci.org/", "license": "Free, attribution required (ESA CCI)",
     "description": "全球 300m 土地覆盖年度图；中国范围按约 2 km 降采样，用于森林/农田/草地/城市/荒漠着色。",
     "used_for": ["土地覆盖", "地形着色"]},
    {"id": "wri_gppd", "title": "Global Power Plant Database v1.3.0", "publisher": "World Resources Institute",
     "homepage": "https://datasets.wri.org/dataset/globalpowerplantdatabase", "license": "CC BY 4.0",
     "description": "全球电厂点位与装机容量；只绘制达到各类型阈值的中国电厂。", "used_for": ["能源资源"]},
    {"id": "ourairports", "title": "OurAirports", "publisher": "OurAirports", "homepage": "https://ourairports.com/data/",
     "license": "Public domain", "description": "机场点位；只取中国大型与中型机场。", "used_for": ["机场"]},
]

counties_out = {
    "vintage": "县级边界 geoBoundaries；人口为 Kontur 22km H3 汇总（2023-11）",
    "fields": [
        {"key": "geoid", "label": "ID", "format": "text"},
        {"key": "name", "label": "区县", "format": "text"},
        {"key": "state", "label": "省份", "format": "text"},
        {"key": "population", "label": "人口", "format": "int", "unit": "people", "source": "kontur_pop",
         "description": "Kontur 22km H3 人口按与区县相交面积分摊（2023-11）；无六边形中心的区县也保留人口。"},
        {"key": "land_km2", "label": "面积", "format": "km2", "unit": "km²", "source": "geoboundaries",
         "description": "Albers 投影面积。"},
        {"key": "density", "label": "人口密度", "format": "float", "unit": "people / km²", "source": "kontur_pop"},
        {"key": "elev", "label": "平均海拔", "format": "int", "unit": "m", "source": "etopo"},
        {"key": "urban", "label": "建成区占比", "format": "pct", "source": "esa_cci_lc"},
        {"key": "forest", "label": "森林占比", "format": "pct", "source": "esa_cci_lc"},
        {"key": "crop", "label": "农田占比", "format": "pct", "source": "esa_cci_lc"},
        {"key": "grass", "label": "草地占比", "format": "pct", "source": "esa_cci_lc"},
        {"key": "cell", "label": "代表六边形", "format": "int"},
    ],
    "columns": ["geoid", "name", "state", "population", "land_km2", "density", "elev", "urban", "forest", "crop", "grass", "cell"],
    "rows": [],
}
for cs in sorted(county_stats, key=lambda x: (x["prov"], x["idx"])):
    counties_out["rows"].append([
        str(cs["idx"]), cs["name"], states[cs["prov"]]["abbr"], cs["population"],
        round(cs["land_km2"], 1) if cs["land_km2"] else None,
        round(cs["density"], 1) if cs["density"] else None,
        round(cs["elev"]) if cs["elev"] is not None else None,
        round(cs["urban"], 4) if cs["urban"] is not None else None,
        round(cs["forest"], 4) if cs["forest"] is not None else None,
        round(cs["crop"], 4) if cs["crop"] is not None else None,
        round(cs["grass"], 4) if cs["grass"] is not None else None,
        cs["cells"][0] if cs["cells"] else None,
    ])

OUT.mkdir(parents=True, exist_ok=True)
for name, obj in {
    "world": world, "cities": cities, "states": states_out, "nation": nation,
    "lenses": lenses_file, "resources": resources, "infrastructure": infrastructure,
    "counties": counties_out, "sources": sources,
}.items():
    (OUT / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":"), default=lambda o: int(o) if isinstance(o, np.integer) else float(o) if isinstance(o, np.floating) else str(o)))
    print("wrote", name, (OUT / f"{name}.json").stat().st_size // 1024, "KB")

land = sum(1 for o in owner if o >= 0)
print(f"land cells {land}; states {len(states_out)}; cities {len(cities)}; plants {len(items)}; airports {len(airports)}")

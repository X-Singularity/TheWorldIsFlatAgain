#!/usr/bin/env python3
"""Japan-Korea prototype builder for the usaciv engine.

Produces web-jpkr/data/{world,cities,states,nation,lenses,resources,
infrastructure,sources}.json from data/raw/:

  * geoBoundaries JPN/KOR ADM1 (prefectures/provinces)
  * ETOPO1 subset (etopo_jpkr.csv), ESA CCI land cover 2020
  * Natural Earth 1:50m countries/lakes/rivers
  * Kontur Population 22 km H3 (2023-11)
  * GeoNames cities15000 (JP/KR rows)
  * WRI Global Power Plant Database, OurAirports

Statistics are country-level (Japan 124.0M / $4.10T, Korea 51.7M / $1.88T,
2024 nominal, World Bank/IMF), allocated to prefectures by Kontur population.
North Korea uses an estimated ~26.2M population and ~$28B nominal GDP (2023,
external estimate; not an official series), shown with that caveat. Regional
GDP is therefore a proxy, not a published regional account.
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
from shapely.geometry import Point, Polygon, shape
from shapely.ops import transform as shp_transform
from shapely.prepared import prep
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[2]  # repository root
RAW = ROOT / "data" / "raw"
OUT = ROOT / "regions" / "jpkr" / "web" / "data"
R_EARTH = 6371.0088
SQRT3 = math.sqrt(3)
HEX_R = 15.0
HEX_AREA = 1.5 * SQRT3 * HEX_R * HEX_R


class AlbersJPKR:
    """Albers equal-area for Japan/Korea: 30°N/45°N, central meridian 135°E."""

    def __init__(self, lat1=30.0, lat2=45.0, lat0=0.0, lon0=135.0):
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
        return math.degrees(self.lon0 + theta / self.n), math.degrees(
            math.asin(max(-1.0, min(1.0, s)))
        )


PROJ = AlbersJPKR()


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
JP_ZH = {
    "Hokkaido": "北海道", "Aomori": "青森", "Iwate": "岩手", "Miyagi": "宫城",
    "Akita": "秋田", "Yamagata": "山形", "Fukushima": "福岛", "Ibaraki": "茨城",
    "Tochigi": "栃木", "Gunma": "群马", "Saitama": "埼玉", "Chiba": "千叶",
    "Tokyo": "东京", "Kanagawa": "神奈川", "Niigata": "新潟", "Toyama": "富山",
    "Ishikawa": "石川", "Fukui": "福井", "Yamanashi": "山梨", "Nagano": "长野",
    "Gifu": "岐阜", "Shizuoka": "静冈", "Aichi": "爱知", "Mie": "三重",
    "Shiga": "滋贺", "Kyoto": "京都", "Osaka": "大阪", "Hyogo": "兵库",
    "Nara": "奈良", "Wakayama": "和歌山", "Tottori": "鸟取", "Shimane": "岛根",
    "Okayama": "冈山", "Hiroshima": "广岛", "Yamaguchi": "山口", "Tokushima": "德岛",
    "Kagawa": "香川", "Ehime": "爱媛", "Kochi": "高知", "Fukuoka": "福冈",
    "Saga": "佐贺", "Nagasaki": "长崎", "Kumamoto": "熊本", "Oita": "大分",
    "Miyazaki": "宫崎", "Kagoshima": "鹿儿岛", "Okinawa": "冲绳",
}
KR_ZH = {
    "Seoul": "首尔", "Busan": "釜山", "Daegu": "大邱", "Incheon": "仁川",
    "Gwangju": "光州", "Daejeon": "大田", "Ulsan": "蔚山", "Sejong": "世宗",
    "Gyeonggi": "京畿", "Gangwon": "江原", "North Chungcheong": "忠北",
    "South Chungcheong": "忠南", "North Jeolla": "全北", "South Jeolla": "全南",
    "North Gyeongsang": "庆北", "South Gyeongsang": "庆南", "Jeju": "济州",
}
PRK_ZH = {
    "Jagang": "慈江道", "Kangwon": "江原道", "Nampo": "南浦市",
    "North Hamgyong": "咸镜北道", "North Hwanghae": "黄海北道",
    "North Pyongan": "平安北道", "Pyongyang": "平壤市", "Ryanggang": "两江道",
    "South Hamgyong": "咸镜南道", "South Hwanghae": "黄海南道",
    "South Pyongan": "平安南道",
}
CITY_ZH = {
    "Tokyo": "东京", "Yokohama": "横滨", "Osaka": "大阪", "Nagoya": "名古屋",
    "Sapporo": "札幌", "Fukuoka": "福冈", "Kobe": "神户", "Kyoto": "京都",
    "Kawasaki": "川崎", "Saitama": "埼玉", "Hiroshima": "广岛", "Sendai": "仙台",
    "Chiba": "千叶", "Kitakyushu": "北九州", "Sakai": "堺", "Niigata": "新潟",
    "Hamamatsu": "滨松", "Kumamoto": "熊本", "Sagamihara": "相模原", "Okayama": "冈山",
    "Shizuoka": "静冈", "Kagoshima": "鹿儿岛", "Nagasaki": "长崎", "Oita": "大分",
    "Kanazawa": "金泽", "Matsuyama": "松山", "Tokushima": "德岛", "Takamatsu": "高松",
    "Kochi": "高知", "Gifu": "岐阜", "Nara": "奈良", "Wakayama": "和歌山",
    "Funabashi": "船桥", "Hachioji": "八王子", "Himeji": "姬路", "Matsudo": "松户",
    "Nishinomiya": "西宫", "Kurashiki": "仓敷", "Ichikawa": "市川", "Fukuyama": "福山",
    "Yokosuka": "横须贺", "Kasugai": "春日井", "Machida": "町田", "Toyota": "丰田",
    "Takatsuki": "高槻", "Okazaki": "冈崎", "Suita": "吹田", "Kashiwa": "柏",
    "Takasaki": "高崎", "Toyama": "富山", "Koriyama": "郡山", "Akita": "秋田",
    "Aomori": "青森", "Morioka": "盛冈", "Fukushima": "福岛", "Yamagata": "山形",
    "Mito": "水户", "Utsunomiya": "宇都宫", "Maebashi": "前桥", "Kofu": "甲府",
    "Tsu": "津", "Otsu": "大津", "Naha": "那霸",
    "Seoul": "首尔", "Busan": "釜山", "Incheon": "仁川", "Daegu": "大邱",
    "Daejeon": "大田", "Gwangju": "光州", "Ulsan": "蔚山", "Suwon": "水原",
    "Changwon": "昌原", "Goyang": "高阳", "Seongnam": "城南", "Bucheon": "富川",
    "Hwaseong": "华城", "Cheongju": "清州", "Ansan": "安山", "Jeonju": "全州",
    "Cheonan": "天安", "Namyangju": "南杨州", "Anyang": "安养", "Gimhae": "金海",
    "Pohang": "浦项", "Jeju": "济州", "Chuncheon": "春川", "Mokpo": "木浦",
    "Wonju": "原州", "Gangneung": "江陵", "Yeosu": "丽水", "Suncheon": "顺天",
    "Gyeongju": "庆州", "Andong": "安东", "Gumi": "龟尾", "Iksan": "益山",
    "Gunsan": "群山", "Gwangmyeong": "光明", "Siheung": "始兴", "Pyeongtaek": "平泽",
    "Osan": "乌山", "Icheon": "利川", "Gimpo": "金浦", "Paju": "坡州",
    "Uijeongbu": "议政府", "Yangju": "杨州", "Guri": "九里", "Hanam": "河南",
    "Uiwang": "义王", "Gwacheon": "果川", "Gunpo": "军浦", "Anseong": "安城",
    "Asan": "牙山", "Seosan": "瑞山", "Dangjin": "唐津", "Nonsan": "论山",
    "Gongju": "公州", "Boryeong": "保宁", "Jecheon": "堤川", "Chungju": "忠州",
    "Samcheok": "三陟", "Sokcho": "束草", "Taebaek": "太白", "Miryang": "密阳",
    "Yangsan": "梁山", "Geoje": "巨济", "Jinju": "晋州", "Sacheon": "泗川",
    "Tongyeong": "统营", "Gimcheon": "金泉", "Yeongju": "荣州", "Sangju": "尚州",
    "Muan": "务安", "Naju": "罗州", "Gwangyang": "光阳",
    "Pyongyang": "平壤", "Hamhung": "咸兴", "Chongjin": "清津", "Nampo": "南浦",
    "Wonsan": "元山", "Sinuiju": "新义州", "Kaesong": "开城", "Sariwon": "沙里院",
    "Kanggye": "江界", "Hyesan": "惠山", "Haeju": "海州", "Rason": "罗先",
    "Manpo": "满浦", "Kimchaek": "金策", "Songnim": "松林", "Tanchon": "端川",
    "Sunchon": "顺川", "Anju": "安州", "Tokchon": "德川", "Hoeryong": "会宁",
    "Sinpo": "新浦", "Kusong": "龟城", "Ryongchon": "龙川", "Kaechon": "价川",
    "Hamhŭng": "咸兴", "Namp’o": "南浦", "Sunch’ŏn": "顺川", "Hŭngnam": "兴南",
    "Kaesŏng": "开城", "Wŏnsan": "元山", "Man’gyŏngdae-ri": "万景台",
    "Kaech’ŏn": "价川", "Sariwŏn-si": "沙里院",
}
COUNTRY = {
    "JPN": {"name": "日本", "pop": 124_000_000, "gdp": 4.10e12, "gdp_year": 2024},
    "KOR": {"name": "韩国", "pop": 51_700_000, "gdp": 1.88e12, "gdp_year": 2024},
    # DPRK has no official nominal GDP series in the World Bank/IMF data used
    # here. The value is an external estimate, shown with that caveat in the
    # nation note and sources; population is the UN/World Bank estimate.
    "PRK": {"name": "朝鲜", "pop": 26_200_000, "gdp": 2.8e10, "gdp_year": 2023},
}


def canon(name: str) -> str:
    n = (name or "").strip()
    for suffix in (
        " Prefecture", " Province", " Metropolitan City", " Special City",
        " Special Self-Governing Province", " Metropolitan Autonomous City",
        " Special Self-Governing City", " City",
    ):
        if n.endswith(suffix):
            n = n[: -len(suffix)]
    return n


# ── boundaries ───────────────────────────────────────────────────────────────
NAMES_ZH = {"JPN": JP_ZH, "KOR": KR_ZH, "PRK": PRK_ZH}
states = []
for iso, slug in (("JPN", "jpn"), ("KOR", "kor"), ("PRK", "prk")):
    adm = json.loads((RAW / f"{slug}-adm1.geojson").read_text())
    for f in adm["features"]:
        p = f["properties"]
        name = canon(p.get("shapeName", ""))
        g = shape(f["geometry"])
        if not g.is_valid:
            g = g.buffer(0)
        abbr = (p.get("shapeISO") or f"{iso}-{len(states)}").replace(" ", "")
        states.append({
            "index": len(states), "name": name,
            "zh": NAMES_ZH[iso].get(name, name),
            "abbr": abbr, "country": iso,
            "geom": g, "prep": prep(g), "cells": [],
        })

minx, miny, maxx, maxy = project_geom_bounds([s["geom"] for s in states])
# Extra ocean on the sides keeps the hex-grid edge off screen at the default
# camera fit (the Japan/Korea bbox is otherwise narrower than a 16:9 view).
MARGIN_X, MARGIN_Y = 600.0, 100.0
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

# ── terrain ──────────────────────────────────────────────────────────────────
samples = []
with (RAW / "etopo_jpkr.csv").open() as fh:
    next(fh)
    next(fh)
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


# ── natural earth / land cover ───────────────────────────────────────────────
ne_countries = [shape(f["geometry"]) for f in json.loads(
    (RAW / "ne_countries.geojson").read_text())["features"]]
ne_countries = [g if g.is_valid else g.buffer(0) for g in ne_countries]
country_tree = STRtree(ne_countries)
lakes_path = RAW / "ne_lakes50.geojson" if (RAW / "ne_lakes50.geojson").exists() else RAW / "ne_lakes.geojson"
ne_lakes = [shape(f["geometry"]) for f in json.loads(lakes_path.read_text())["features"]]
ne_lakes = [g if g.is_valid else g.buffer(0) for g in ne_lakes]
lake_tree = STRtree(ne_lakes)

LC_GRID = np.load(RAW / "landcover_jpkr_0p02.npy")
LC_LON0, LC_LAT1, LC_RES = 124.0, 46.0, 0.02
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
        if max(xs) < 124 or min(xs) > 147 or max(ys) < 30 or min(ys) > 46:
            continue
        pts = []
        for lon, lat in ln.coords:
            x, y = to_map(lon, lat)
            pts.extend([round(x, 1), round(y, 1)])
        ne_rivers.append({"name": p.get("name"), "rank": p.get("scalerank", 10), "pts": pts})

# ── cells: ownership / terrain / land cover ─────────────────────────────────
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

# ── population: Kontur H3 → states / hexes ──────────────────────────────────
hex_pop = [0.0] * N
state_pop_raw = [0.0] * len(states)
conn = sqlite3.connect(RAW / "kontur_pop_r4.gpkg")
for h3id, pop in conn.execute("select h3, population from population where population > 0"):
    try:
        lat, lon = h3.cell_to_latlng(h3id)
    except Exception:
        continue
    x, y = to_map(lon, lat)
    ci = grid.cell_at(x, y)
    if not (0 <= ci < N and owner[ci] >= 0):
        continue
    hex_pop[ci] += pop
    state_pop_raw[owner[ci]] += pop
conn.close()

for iso, meta in COUNTRY.items():
    raw = sum(state_pop_raw[s["index"]] for s in states if s["country"] == iso)
    scale = (meta["pop"] / raw) if raw else 1.0
    for s in states:
        if s["country"] == iso:
            s["pop"] = state_pop_raw[s["index"]] * scale
            s["gdp"] = meta["gdp"] * (s["pop"] / meta["pop"])
    for ci in range(N):
        if owner[ci] >= 0 and states[owner[ci]]["country"] == iso:
            hex_pop[ci] *= scale
print("population", int(sum(hex_pop)), "states", len(states))

# ── cities ──────────────────────────────────────────────────────────────────
city_rows = list(csv.DictReader((RAW / "cities_jpkr.csv").open(encoding="utf-8")))
city_rows.sort(key=lambda r: int(r["population"] or 0), reverse=True)
state_capitals = {}
for s in states:
    rp = s["geom"].representative_point()
    best = None
    for r in city_rows:
        if r["country"] != s["country"]:
            continue
        d = (float(r["lon"]) - rp.x) ** 2 + (float(r["lat"]) - rp.y) ** 2
        if best is None or d < best[0]:
            best = (d, r)
    if best:
        state_capitals[s["index"]] = best[1]

cities = []
used = set()
for r in city_rows:
    pop = int(r["population"] or 0)
    capital = any(c is r for c in state_capitals.values())
    if pop < 300_000 and not capital:
        continue
    lon, lat = float(r["lon"]), float(r["lat"])
    pt = Point(lon, lat)
    st = next((s for s in states if s["prep"].contains(pt)), None)
    if st is None:
        st = min((s for s in states if s["country"] == r["country"]),
                 key=lambda s: s["geom"].distance(pt))
    x, y = to_map(lon, lat)
    ci = grid.cell_at(x, y)
    if not (0 <= ci < N and owner[ci] >= 0):
        continue
    key = r["geonameid"]
    if key in used:
        continue
    used.add(key)
    meta = COUNTRY[st["country"]]
    gdp = meta["gdp"] * pop / meta["pop"]
    raw_name = r["name"]
    zh = CITY_ZH.get(raw_name) or CITY_ZH.get(raw_name.removesuffix("-si")) or raw_name
    capital_city = state_capitals.get(st["index"]) is r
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
        "id": f"jk-{r['geonameid']}", "name": zh, "full": f"{zh} · {st['zh']}",
        "states": [st["abbr"]], "metro": pop >= 1_000_000, "capital": capital_city,
        "x": round(x, 1), "y": round(y, 1), "cell": ci, "state": st["abbr"],
        "population": pop, "employed": None,
        "yields": {"gold": gdp}, "jobs": {}, "median_income": None,
        "median_rent": None, "home_value": None, "unemployment": None,
        "rent_burden": None, "gdp": gdp, "gdp_year": meta["gdp_year"], "growth": None,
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
    ("gdp", "prosperity", "省级 GDP", "美元", "usd", "log",
     lambda i: states[owner[i]]["gdp"], "gold",
     "国家 GDP 按人口份额分摊到都道府县/广域市；不是公布的地区 GDP。"),
    ("gdp_pc", "prosperity", "人均 GDP", "美元/人", "usd", "log",
     lambda i: (states[owner[i]]["gdp"] / states[owner[i]]["pop"]
                if states[owner[i]]["pop"] else None), "purple",
     "分摊后的地区 GDP ÷ Kontur 人口。"),
    ("density", "people", "人口密度", "人/km²", "float", "log",
     lambda i: (hex_pop[i] / HEX_AREA if owner[i] >= 0 else None), "blue",
     "六边形人口 ÷ 六边形面积；人口来自 Kontur 全球 22km H3 单元（2023-11）。"),
    ("pop", "people", "人口", "人", "int", "log",
     lambda i: (hex_pop[i] if owner[i] >= 0 else None), "blue",
     "Kontur 22km H3 人口单元按中心落到六边形后求和（2023-11）。"),
    ("urban", "people", "建成区占比", "%", "pct", "linear",
     lambda i: (pct["developed"][i] / 100 if owner[i] >= 0 else None), "gold",
     "ESA CCI 300m 土地覆盖中城市/建成区在六边形样本中的占比（约 2 km 采样）。"),
]:
    vals, dom = lens_values(fn, scale)
    lenses.append({
        "id": lid, "group": group, "name": name, "icon": f"l-{lid}", "emoji": "•",
        "unit": unit, "format": fmt, "scale": scale,
        "domain": [round(dom[0], 2), round(dom[1], 2)], "ramp": ramp(rp),
        "higher_is": "neutral", "source": "country_stats",
        "description": desc, "values": [None if v is None else round(v, 2) for v in vals],
    })
lenses_file = {
    "vintage": "国家 2024；ETOPO1",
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
        if r.get("country") not in COUNTRY:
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
        if r.get("iso_country") not in ("JP", "KR", "KP"):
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
    "rules": {"airports": "日本/韩国境内 OurAirports 大型与中型机场；没有吞吐量数据。"},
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
    gdp, pop = st["gdp"], st["pop"]
    cell_list = st["cells"]
    cx = round(np.mean([cell_xy[c][0] for c in cell_list]), 1) if cell_list else None
    cy = round(np.mean([cell_xy[c][1] for c in cell_list]), 1) if cell_list else None
    states_out.append({
        "fips": st["abbr"], "abbr": st["abbr"], "name": st["name"],
        "population": round(pop), "employed": None,
        "yields": {"gold": gdp} if gdp else {},
        "jobs": {}, "median_income": None, "median_rent": None, "home_value": None,
        "unemployment": None, "rent_burden": None,
        "gdp": gdp, "gdp_year": COUNTRY[st["country"]]["gdp_year"], "growth": None,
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
    "vintage": "日本/韩国 2024（World Bank / IMF）；朝鲜人口与 GDP 为外部估算",
    "year": 2024,
    "gdp_vintage": "日本/韩国 2024 年名义 GDP；朝鲜 2023 年估算（非官方）",
    "nation": {
        "population": nation_pop, "employed": None,
        "yields": {"gold": nation_gdp}, "jobs": {},
        "gdp": nation_gdp, "gdp_year": 2024, "growth": None,
    },
    "yields": [{
        "key": "gold", "icon": "y-gold", "emoji": "🪙", "label": "GDP",
        "color": "#e0b54c", "unit": "usd",
        "description": "日本与韩国 2024 年名义 GDP（World Bank/IMF）；朝鲜 GDP 为 2023 年外部估算，非官方数据。",
    }],
    "industries": {},
}

sources = [
    {"id": "geoboundaries", "title": "geoBoundaries JPN/KOR/PRK ADM1",
     "publisher": "geoBoundaries (William & Mary)", "homepage": "https://www.geoboundaries.org/",
     "license": "Public domain / ODbL", "description": "日本 47 都道府县、韩国 17 个一级行政区、朝鲜 11 个一级行政区边界。",
     "used_for": ["行政区边界", "州/县归属"]},
    {"id": "etopo", "title": "ETOPO1 global relief", "publisher": "NOAA NCEI (via ERDDAP)",
     "homepage": "https://www.ncei.noaa.gov/products/etopo-global-relief-model",
     "license": "Public domain", "description": "日本/韩国/朝鲜范围约 5 km 采样，用于地形起伏。",
     "used_for": ["地形起伏", "海拔"]},
    {"id": "esa_cci_lc", "title": "ESA CCI Land Cover 300m (2020)",
     "publisher": "ESA Climate Change Initiative", "homepage": "https://www.esa-landcover-cci.org/",
     "license": "Free, attribution required (ESA CCI)",
     "description": "森林/农田/草地/城市等土地覆盖，降采样到约 2 km。", "used_for": ["土地覆盖"]},
    {"id": "natural_earth", "title": "Natural Earth 1:50m", "publisher": "Natural Earth",
     "homepage": "https://www.naturalearthdata.com/", "license": "Public domain",
     "description": "邻国陆地、湖泊与主要河流。", "used_for": ["水陆边界", "湖泊", "河流"]},
    {"id": "country_stats", "title": "国家人口与 GDP", "publisher": "World Bank / IMF；朝鲜为外部估算",
     "homepage": "https://data.worldbank.org/", "license": "CC BY 4.0",
     "description": "日本 1.24 亿人 / 4.10 万亿美元、韩国 5,170 万人 / 1.88 万亿美元（2024）；朝鲜约 2,620 万人，GDP 约 280 亿美元为 2023 年外部估算（非官方）；按人口分摊到一级行政区。",
     "used_for": ["人口", "省级 GDP"]},
    {"id": "kontur_pop", "title": "Kontur Population (22 km H3, 2023-11)", "publisher": "Kontur / HDX",
     "homepage": "https://data.humdata.org/dataset/kontur-population-dataset-22km",
     "license": "CC BY", "description": "全球 22km H3 人口单元，按中心落到六边形后求和。",
     "used_for": ["六边形人口", "人口密度"]},
    {"id": "geonames", "title": "GeoNames cities15000", "publisher": "GeoNames",
     "homepage": "https://www.geonames.org/", "license": "CC BY 4.0",
     "description": "日本/韩国/朝鲜人口 ≥1.5 万的城市点位；地图取 ≥50 万或一级行政区首府。",
     "used_for": ["城市"]},
    {"id": "wri_gppd", "title": "Global Power Plant Database v1.3.0", "publisher": "World Resources Institute",
     "homepage": "https://datasets.wri.org/dataset/globalpowerplantdatabase", "license": "CC BY 4.0",
     "description": "日本/韩国/朝鲜电厂点位与装机容量，只绘制达到阈值的站点。", "used_for": ["能源资源"]},
    {"id": "ourairports", "title": "OurAirports", "publisher": "OurAirports",
     "homepage": "https://ourairports.com/data/", "license": "Public domain",
     "description": "日本/韩国/朝鲜大型与中型机场。", "used_for": ["机场"]},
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

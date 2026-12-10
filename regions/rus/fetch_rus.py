#!/usr/bin/env python3
"""Download Russia / Belarus / Ukraine prototype inputs into data/raw/.

Longitudes are unwrapped to 0..210° for this map: Chukotka (west of 180°)
is shifted +360 so it sits east of the rest of Russia. The ETOPO subset is
fetched twice (10..180 and -180..-150) and the western part is shifted +360.

Outputs:
  etopo_rus.csv          (1/15°, lon 10..210, lat 38..82)
  cities_rus.csv
  rus_adm/*.geojson      (geoBoundaries ADM1)
  worldpop/*.tif
"""
from __future__ import annotations

import csv
import json
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # repository root
RAW = ROOT / "data" / "raw"
RAW.mkdir(parents=True, exist_ok=True)
GB = "https://www.geoboundaries.org/api/current/gbOpen/{iso}/{level}/"
BANDS = [(38, 60), (60, 82)]
ETOPO = (
    "https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv"
    "?altitude%5B({a}):4:({b})%5D%5B({lon0}):4:({lon1})%5D"
)

RUS = ["RUS", "BLR", "UKR"]


def get(url: str, attempts: int = 5) -> bytes:
    last = None
    for i in range(attempts):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}
            )
            with urllib.request.urlopen(req, timeout=300) as r:
                return r.read()
        except Exception as exc:
            last = exc
            time.sleep(3 + 3 * i)
    raise last  # type: ignore[misc]


def etopo_rows(lon0: int, lon1: int) -> list[str]:
    parts: list[str] = []
    for i, (a, b) in enumerate(BANDS):
        body = get(ETOPO.format(a=a, b=b, lon0=lon0, lon1=lon1)).decode("utf-8", "replace")
        lines = body.splitlines()
        parts.extend(lines[2:] if i else lines)
        print("band", a, b, lon0, lon1, len(body) // 1024, "KB")
    return parts


WP_BASE = (
    "https://data.worldpop.org/GIS/Population/Global_2000_2020_1km/2020/"
    "{iso}/{low}_ppp_2020_1km_Aggregated.tif"
)


def fetch_worldpop() -> None:
    out = RAW / "worldpop"
    out.mkdir(exist_ok=True)

    def one(iso: str) -> None:
        dest = out / f"{iso}.tif"
        if dest.exists() and dest.stat().st_size > 1000:
            return
        dest.write_bytes(get(WP_BASE.format(iso=iso, low=iso.lower())))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(one, RUS))


def fetch_adm1() -> None:
    out = RAW / "rus_adm"
    out.mkdir(exist_ok=True)

    def one(iso: str) -> None:
        dest = out / f"{iso}-ADM1.geojson"
        if dest.exists() and dest.stat().st_size > 1000:
            return
        meta = json.loads(get(GB.format(iso=iso, level="ADM1")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB", meta.get("admUnitCount"))

    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(one, RUS))


def main() -> None:
    dest = RAW / "etopo_rus.csv"
    if not dest.exists() or dest.stat().st_size < 1_000_000:
        rows = etopo_rows(10, 180)
        west = etopo_rows(-180, -150)
        shifted = 0
        for line in west:
            c = line.split(",")
            try:
                lon = float(c[1])
            except (ValueError, IndexError):
                rows.append(line)
                continue
            c[1] = f"{lon + 360:.4f}"
            rows.append(",".join(c))
            shifted += 1
        dest.write_text("\n".join(rows) + "\n")
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB", "shifted", shifted)

    dest = RAW / "cities_rus.csv"
    src = RAW / "cities15000.txt"
    if not dest.exists() and src.exists():
        codes = {"RU", "BY", "UA"}
        rows = []
        with src.open(encoding="utf-8") as fh:
            for line in fh:
                c = line.rstrip("\n").split("\t")
                if len(c) < 15 or c[8] not in codes:
                    continue
                rows.append((c[0], c[1], c[4], c[5], c[8], c[10] if len(c) > 10 else "", c[14]))
        with dest.open("w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(["geonameid", "name", "lat", "lon", "country", "admin1", "population"])
            w.writerows(rows)
        print("wrote", dest.name, len(rows), "rows")

    fetch_worldpop()
    fetch_adm1()


if __name__ == "__main__":
    main()

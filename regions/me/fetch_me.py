#!/usr/bin/env python3
"""Download Middle East prototype inputs into data/raw/.

Outputs:
  etopo_me.csv           (1/15° subset over the map rectangle: lon 15..75, lat 5..50)
  bhr-adm0.geojson       (Bahrain is too small for Natural Earth 110m)
  cities_me.csv          (GeoNames rows for the 17 mapped countries)
  me_adm/*.geojson       (geoBoundaries ADM1)
  worldpop/*.tif         (WorldPop 1 km rasters)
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
LON0, LON1 = 15, 75
BANDS = [(5, 30), (30, 50)]
ETOPO = (
    "https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv"
    f"?altitude%5B({{a}}):4:({{b}})%5D%5B({LON0}):4:({LON1})%5D"
)

# Greater Middle East: the Arabian Peninsula, the Levant, Turkey, Iran, Egypt.
ME = ["BHR", "CYP", "EGY", "IRN", "IRQ", "ISR", "JOR", "KWT", "LBN", "OMN",
      "PSE", "QAT", "SAU", "SYR", "TUR", "ARE", "YEM"]


def get(url: str, attempts: int = 5) -> bytes:
    last = None
    for i in range(attempts):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}
            )
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.read()
        except Exception as exc:
            last = exc
            time.sleep(3 + 3 * i)
    raise last  # type: ignore[misc]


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

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(one, ME))


def fetch_adm1() -> None:
    out = RAW / "me_adm"
    out.mkdir(exist_ok=True)

    def one(iso: str) -> None:
        dest = out / f"{iso}-ADM1.geojson"
        if dest.exists() and dest.stat().st_size > 1000:
            return
        meta = json.loads(get(GB.format(iso=iso, level="ADM1")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB", meta.get("admUnitCount"))

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(one, ME))


def main() -> None:
    dest = RAW / "etopo_me.csv"
    if not dest.exists() or dest.stat().st_size < 500_000:
        parts = []
        for a, b in BANDS:
            body = get(ETOPO.format(a=a, b=b)).decode("utf-8", "replace")
            lines = body.splitlines()
            parts.extend(lines[2:] if a > BANDS[0][0] else lines)
            print("band", a, b, len(body) // 1024, "KB")
        dest.write_text("\n".join(parts) + "\n")
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    dest = RAW / "bhr-adm0.geojson"
    if not dest.exists():
        meta = json.loads(get(GB.format(iso="BHR", level="ADM0")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    dest = RAW / "cities_me.csv"
    src = RAW / "cities15000.txt"
    if not dest.exists() and src.exists():
        codes = {"BH", "CY", "EG", "IR", "IQ", "IL", "JO", "KW", "LB", "OM",
                 "PS", "QA", "SA", "SY", "TR", "AE", "YE"}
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

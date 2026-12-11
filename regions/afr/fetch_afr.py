#!/usr/bin/env python3
"""Download Africa prototype inputs into data/raw/.

Outputs:
  etopo_afr.csv          (1/15° subset: lon -27..59, lat -36..38)
  {slug}-adm0.geojson    (5 island states missing from Natural Earth 110m)
  cities_afr.csv
  afr_adm/*.geojson      (geoBoundaries ADM1, 54 countries)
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
LON0, LON1 = -27, 59
BANDS = [(-36, 0), (0, 38)]
ETOPO = (
    "https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv"
    f"?altitude%5B({{a}}):4:({{b}})%5D%5B({LON0}):4:({LON1})%5D"
)

AFR = ["DZA", "AGO", "BEN", "BWA", "BFA", "BDI", "CPV", "CMR", "CAF", "TCD",
       "COM", "COG", "COD", "DJI", "EGY", "GNQ", "ERI", "SWZ", "ETH", "GAB",
       "GMB", "GHA", "GIN", "GNB", "CIV", "KEN", "LSO", "LBR", "LBY", "MDG",
       "MWI", "MLI", "MRT", "MUS", "MAR", "MOZ", "NAM", "NER", "NGA", "RWA",
       "STP", "SEN", "SYC", "SLE", "SOM", "ZAF", "SSD", "SDN", "TZA", "TGO",
       "TUN", "UGA", "ZMB", "ZWE"]
# Natural Earth 110m omits these tiny island states; ADM0 comes from geoBoundaries.
ADM0 = {"CPV": "cpv", "COM": "com", "MUS": "mus", "STP": "stp", "SYC": "syc"}


def get(url: str, attempts: int = 5) -> bytes:
    last = None
    for i in range(attempts):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}
            )
            with urllib.request.urlopen(req, timeout=240) as r:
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

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(one, AFR))


def fetch_adm1() -> None:
    out = RAW / "afr_adm"
    out.mkdir(exist_ok=True)

    def one(iso: str) -> None:
        dest = out / f"{iso}-ADM1.geojson"
        if dest.exists() and dest.stat().st_size > 1000:
            return
        meta = json.loads(get(GB.format(iso=iso, level="ADM1")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB", meta.get("admUnitCount"))

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(one, AFR))


def main() -> None:
    dest = RAW / "etopo_afr.csv"
    if not dest.exists() or dest.stat().st_size < 500_000:
        parts = []
        for a, b in BANDS:
            body = get(ETOPO.format(a=a, b=b)).decode("utf-8", "replace")
            lines = body.splitlines()
            parts.extend(lines[2:] if a > BANDS[0][0] else lines)
            print("band", a, b, len(body) // 1024, "KB")
        dest.write_text("\n".join(parts) + "\n")
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    for iso, slug in ADM0.items():
        dest = RAW / f"{slug}-adm0.geojson"
        if dest.exists():
            continue
        meta = json.loads(get(GB.format(iso=iso, level="ADM0")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    dest = RAW / "cities_afr.csv"
    src = RAW / "cities15000.txt"
    if not dest.exists() and src.exists():
        codes = {"DZ", "AO", "BJ", "BW", "BF", "BI", "CV", "CM", "CF", "TD",
                 "KM", "CG", "CD", "DJ", "EG", "GQ", "ER", "SZ", "ET", "GA",
                 "GM", "GH", "GN", "GW", "CI", "KE", "LS", "LR", "LY", "MG",
                 "MW", "ML", "MR", "MU", "MA", "MZ", "NA", "NE", "NG", "RW",
                 "ST", "SN", "SC", "SL", "SO", "ZA", "SS", "SD", "TZ", "TG",
                 "TN", "UG", "ZM", "ZW"}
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

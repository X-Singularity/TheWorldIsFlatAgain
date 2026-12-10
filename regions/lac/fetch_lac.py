#!/usr/bin/env python3
"""Download Latin America & Caribbean prototype inputs into data/raw/.

Outputs:
  etopo_lac.csv          (1/15° subset over the map rectangle: lon -140..-10, lat -64..44)
  {slug}-adm0.geojson    (7 small Caribbean states missing from Natural Earth 110m)
  cities_lac.csv         (GeoNames rows for the 33 mapped countries)
  lac_adm/*.geojson      (geoBoundaries ADM1)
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
LON0, LON1 = -140, -10
BANDS = [(-64, -20), (-20, 20), (20, 44)]
ETOPO = (
    "https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv"
    f"?altitude%5B({{a}}):4:({{b}})%5D%5B({LON0}):4:({LON1})%5D"
)

LAC = ["MEX", "BLZ", "CRI", "SLV", "GTM", "HND", "NIC", "PAN",
       "ARG", "BOL", "BRA", "CHL", "COL", "ECU", "GUY", "PRY", "PER", "SUR", "URY", "VEN",
       "CUB", "DOM", "HTI", "JAM", "BHS", "TTO", "BRB", "LCA", "GRD", "ATG", "DMA", "VCT", "KNA"]
# Natural Earth 110m omits these tiny island states; ADM0 comes from geoBoundaries.
ADM0 = {"BRB": "brb", "LCA": "lca", "GRD": "grd", "ATG": "atg",
        "DMA": "dma", "VCT": "vct", "KNA": "kna"}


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

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(one, LAC))


def fetch_adm1() -> None:
    out = RAW / "lac_adm"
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
        list(pool.map(one, LAC))


def main() -> None:
    dest = RAW / "etopo_lac.csv"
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

    dest = RAW / "cities_lac.csv"
    src = RAW / "cities15000.txt"
    if not dest.exists() and src.exists():
        codes = {"MX", "BZ", "CR", "SV", "GT", "HN", "NI", "PA",
                 "AR", "BO", "BR", "CL", "CO", "EC", "GY", "PY", "PE", "SR", "UY", "VE",
                 "CU", "DO", "HT", "JM", "BS", "TT", "BB", "LC", "GD", "AG", "DM", "VC", "KN"}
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

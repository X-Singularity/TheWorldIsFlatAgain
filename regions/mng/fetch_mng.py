#!/usr/bin/env python3
"""Download Mongolia prototype inputs into data/raw/.

Outputs:
  etopo_mng.csv          (1/15° subset: lon 86..121, lat 41..53)
  cities_mng.csv
  mng_adm/*.geojson      (geoBoundaries ADM1, 22 units)
  worldpop/MNG.tif
"""
from __future__ import annotations

import csv
import json
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # repository root
RAW = ROOT / "data" / "raw"
RAW.mkdir(parents=True, exist_ok=True)
GB = "https://www.geoboundaries.org/api/current/gbOpen/{iso}/{level}/"
LON0, LON1 = 86, 121
BANDS = [(41, 47), (47, 53)]
ETOPO = (
    "https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv"
    f"?altitude%5B({{a}}):4:({{b}})%5D%5B({LON0}):4:({LON1})%5D"
)

MNG = ["MNG"]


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


def main() -> None:
    dest = RAW / "etopo_mng.csv"
    if not dest.exists() or dest.stat().st_size < 500_000:
        parts = []
        for a, b in BANDS:
            body = get(ETOPO.format(a=a, b=b)).decode("utf-8", "replace")
            lines = body.splitlines()
            parts.extend(lines[2:] if a > BANDS[0][0] else lines)
            print("band", a, b, len(body) // 1024, "KB")
        dest.write_text("\n".join(parts) + "\n")
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    dest = RAW / "cities_mng.csv"
    src = RAW / "cities15000.txt"
    if not dest.exists() and src.exists():
        rows = []
        with src.open(encoding="utf-8") as fh:
            for line in fh:
                c = line.rstrip("\n").split("\t")
                if len(c) < 15 or c[8] != "MN":
                    continue
                rows.append((c[0], c[1], c[4], c[5], c[8], c[10] if len(c) > 10 else "", c[14]))
        with dest.open("w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(["geonameid", "name", "lat", "lon", "country", "admin1", "population"])
            w.writerows(rows)
        print("wrote", dest.name, len(rows), "rows")

    out = RAW / "worldpop"
    out.mkdir(exist_ok=True)
    dest = out / "MNG.tif"
    if not dest.exists() or dest.stat().st_size < 1000:
        dest.write_bytes(get(WP_BASE.format(iso="MNG", low="mng")))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    out = RAW / "mng_adm"
    out.mkdir(exist_ok=True)
    dest = out / "MNG-ADM1.geojson"
    if not dest.exists() or dest.stat().st_size < 1000:
        meta = json.loads(get(GB.format(iso="MNG", level="ADM1")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB", meta.get("admUnitCount"))


if __name__ == "__main__":
    main()

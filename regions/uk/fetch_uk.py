#!/usr/bin/env python3
"""Download the United Kingdom prototype inputs into data/raw/.

Outputs:
  gbr-adm2.geojson        geoBoundaries GBR ADM2 (216 councils/unitary areas)
  cities_gb.csv           GeoNames city rows for GB (derived from cities15000.txt)
  etopo_uk.csv            (1/20° subset over the full map rectangle)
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
ETOPO = (
    "https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv"
    "?altitude%5B(44):3:(69)%5D%5B(-35):3:(20)%5D"
)


def get(url: str, attempts: int = 5) -> bytes:
    last = None
    for i in range(attempts):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}
            )
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as exc:  # transient proxy / broken pipe
            last = exc
            time.sleep(3 + 3 * i)
    raise last  # type: ignore[misc]


def main() -> None:
    dest = RAW / "gbr-adm2.geojson"
    if dest.exists() and dest.stat().st_size > 10_000:
        print("skip", dest.name)
    else:
        meta = json.loads(get(GB.format(iso="GBR", level="ADM2")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        data = get(url)
        dest.write_bytes(data)
        print("wrote", dest.name, len(data) // 1024, "KB", meta.get("admUnitCount"))

    dest = RAW / "cities_gb.csv"
    src = RAW / "cities15000.txt"
    if dest.exists():
        print("skip", dest.name)
    elif src.exists():
        rows = []
        with src.open(encoding="utf-8") as fh:
            for line in fh:
                c = line.rstrip("\n").split("\t")
                if len(c) < 15 or c[8] != "GB":
                    continue
                rows.append((c[0], c[1], c[4], c[5], c[8], c[10] if len(c) > 10 else "", c[14]))
        with dest.open("w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(["geonameid", "name", "lat", "lon", "country", "admin1", "population"])
            w.writerows(rows)
        print("wrote", dest.name, len(rows), "rows")
    else:
        print("missing cities15000.txt; download it from geonames.org first")

    dest = RAW / "etopo_uk.csv"
    if dest.exists() and dest.stat().st_size > 100_000:
        print("skip", dest.name)
    else:
        data = get(ETOPO)
        dest.write_bytes(data)
        print("wrote", dest.name, len(data) // 1024, "KB")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Download the Japan-Korea prototype inputs into data/raw/.

Outputs:
  jpn-adm1.geojson / jpn-adm2.geojson
  kor-adm1.geojson / kor-adm2.geojson
  etopo_jpkr.csv          (1/20° subset over the full map rectangle: lon 110-168, lat 20-47)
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
    "?altitude%5B(20):3:(47)%5D%5B(110):3:(168)%5D"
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
    for iso, slug, levels in (
        ("JPN", "jpn", ("ADM1", "ADM2")),
        ("KOR", "kor", ("ADM1", "ADM2")),
        ("PRK", "prk", ("ADM1",)),
    ):
        for level in levels:
            dest = RAW / f"{slug}-{level.lower()}.geojson"
            if dest.exists() and dest.stat().st_size > 10_000:
                print("skip", dest.name)
                continue
            meta = json.loads(get(GB.format(iso=iso, level=level)))
            url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
            data = get(url)
            dest.write_bytes(data)
            print("wrote", dest.name, len(data) // 1024, "KB", meta.get("admUnitCount"))

    cities_dest = RAW / "cities_jpkr.csv"
    cities_src = RAW / "cities15000.txt"
    if cities_src.exists():
        rows = []
        with cities_src.open(encoding="utf-8") as fh:
            for line in fh:
                c = line.rstrip("\n").split("\t")
                if len(c) < 15 or c[8] not in ("JP", "KR", "KP"):
                    continue
                rows.append((c[0], c[1], c[4], c[5], c[8], c[10] if len(c) > 10 else "", c[14]))
        with cities_dest.open("w", newline="", encoding="utf-8") as fh:
            writer = csv.writer(fh)
            writer.writerow(["geonameid", "name", "lat", "lon", "country", "admin1", "population"])
            writer.writerows(rows)
        print("wrote", cities_dest.name, len(rows), "rows")

    dest = RAW / "etopo_jpkr.csv"
    if not dest.exists() or dest.stat().st_size < 100_000:
        data = get(ETOPO)
        dest.write_bytes(data)
        print("wrote", dest.name, len(data) // 1024, "KB")
    else:
        print("skip", dest.name)


if __name__ == "__main__":
    main()

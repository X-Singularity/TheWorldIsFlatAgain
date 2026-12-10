#!/usr/bin/env python3
"""Download Europe prototype inputs into data/raw/.

Outputs:
  etopo_eu.csv          (1/15° subset over the full map rectangle: lon -50..76, lat 27..73)
  mlt-adm0.geojson      (Malta is too small for Natural Earth 110m)
  lie-adm0.geojson      (Liechtenstein is too small for Natural Earth 110m)
  cities_eu.csv         (GeoNames rows for the 40 mapped countries)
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
LAT0, LAT1 = 27, 73
LON0, LON1 = -50, 76
BANDS = [(27, 48), (48, 60), (60, 73)]
ETOPO = (
    "https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv"
    f"?altitude%5B({{a}}):4:({{b}})%5D%5B({LON0}):4:({LON1})%5D"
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
        except Exception as exc:
            last = exc
            time.sleep(3 + 3 * i)
    raise last  # type: ignore[misc]


# ADM1 regions for the 41 mapped countries; a few micro/small states stay
# country-level (their ADM1 is either too coarse or too fine).
ADM1_ISO = [
    "AUT", "BEL", "BGR", "HRV", "CYP", "CZE", "DNK", "EST", "FIN", "FRA",
    "DEU", "GRC", "HUN", "IRL", "LVA", "LTU", "LUX", "NLD", "POL", "PRT",
    "ROU", "SVK", "ESP", "SWE", "CHE", "NOR", "ISL", "GBR", "SRB", "BIH",
    "MKD", "ALB", "MDA", "UKR", "BLR",
]
# Italy's geoBoundaries ADM1 is 5 macro-regions; its ADM2 holds the 20 regions.
ADM_LEVEL = {"ITA": "ADM2"}
ADM_LEVEL.update({iso: "ADM1" for iso in ADM1_ISO})
EUROPE = set(ADM_LEVEL) | {"MLT", "LIE", "KOS", "MNE", "SVN"}


WP_BASE = (
    "https://data.worldpop.org/GIS/Population/Global_2000_2020_1km/2020/"
    "{iso}/{low}_ppp_2020_1km_Aggregated.tif"
)


def fetch_worldpop() -> None:
    """1 km population rasters; Kosovo is not published, Kontur covers it."""
    out = RAW / "worldpop"
    out.mkdir(exist_ok=True)

    def one(iso: str) -> None:
        dest = out / f"{iso}.tif"
        if dest.exists() and dest.stat().st_size > 1000:
            return
        dest.write_bytes(get(WP_BASE.format(iso=iso, low=iso.lower())))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(one, [i for i in EUROPE if i != "XKX"]))


def fetch_adm1() -> None:
    out = RAW / "eu_adm"
    out.mkdir(exist_ok=True)

    def one(iso: str) -> None:
        level = ADM_LEVEL[iso]
        dest = out / f"{iso}-{level}.geojson"
        if dest.exists() and dest.stat().st_size > 1000:
            return
        meta = json.loads(get(GB.format(iso=iso, level=level)))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB", meta.get("admUnitCount"))

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(one, ADM_LEVEL))


def main() -> None:
    dest = RAW / "etopo_eu.csv"
    if not dest.exists() or dest.stat().st_size < 500_000:
        parts = []
        for a, b in BANDS:
            body = get(ETOPO.format(a=a, b=b)).decode("utf-8", "replace")
            lines = body.splitlines()
            parts.extend(lines[2:] if a > BANDS[0][0] else lines)
            print("band", a, b, len(body) // 1024, "KB")
        dest.write_text("\n".join(parts) + "\n")
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    for iso, slug in (("MLT", "mlt"), ("LIE", "lie")):
        dest = RAW / f"{slug}-adm0.geojson"
        if dest.exists():
            continue
        meta = json.loads(get(GB.format(iso=iso, level="ADM0")))
        url = meta.get("simplifiedGeometryGeoJSON") or meta["gjDownloadURL"]
        dest.write_bytes(get(url))
        print("wrote", dest.name, dest.stat().st_size // 1024, "KB")

    dest = RAW / "cities_eu.csv"
    src = RAW / "cities15000.txt"
    if not dest.exists() and src.exists():
        codes = {
            "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
            "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
            "SI", "ES", "SE", "CH", "NO", "IS", "LI", "GB", "RS", "BA", "ME", "MK",
            "AL", "XK", "MD", "UA", "BY",
        }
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

#!/usr/bin/env python3
"""Sample ESA CCI land cover (300 m, 2020) for China into a 0.02° array.

The COGs live on Azure Blob; Planetary Computer's SAS endpoint signs the URLs.
We read each of the six 45° tiles over its China intersection, downsample with
the COG overviews to 0.02° (~2 km), and paste into one grid covering
lon 70–140, lat 15–55. Output: data/raw/landcover_0p02.npy.
"""
from __future__ import annotations

import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.windows import from_bounds

ROOT = Path(__file__).resolve().parents[2]  # repository root
RAW = ROOT / "data" / "raw"
RES = 0.02
LON0, LON1, LAT0, LAT1 = 70.0, 140.0, 15.0, 55.0
COLS = int(round((LON1 - LON0) / RES))
ROWS = int(round((LAT1 - LAT0) / RES))

TILES = [
    "N00E045", "N00E090", "N00E135",
    "N45E045", "N45E090", "N45E135",
]
BASE = "https://landcoverdata.blob.core.windows.net/esa-cci-lc/cog/v2.1.1/{t}/2020/C3S-LC-L4-LCCS-Map-300m-P1Y-2020-v2.1.1-{t}-lccs_class.tif"


def signed(url: str) -> str:
    api = "https://planetarycomputer.microsoft.com/api/sas/v1/sign?href=" + urllib.parse.quote(url, safe="")
    last = None
    for attempt in range(6):
        try:
            with urllib.request.urlopen(api, timeout=60) as r:
                return json.load(r)["href"]
        except Exception as e:  # transient broken pipes through the proxy
            last = e
            time.sleep(2 + attempt)
    raise last


def main():
    grid = np.zeros((ROWS, COLS), dtype=np.uint8)
    filled = np.zeros_like(grid, dtype=bool)
    for tile in TILES:
        t0 = time.time()
        for attempt in range(4):
            try:
                url = signed(BASE.format(t=tile))
                break
            except Exception:
                if attempt == 3:
                    raise
                time.sleep(3)
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR"):
            with rasterio.open(url) as src:
                b = src.bounds
                lo0, lo1 = max(b.left, LON0), min(b.right, LON1)
                la0, la1 = max(b.bottom, LAT0), min(b.top, LAT1)
                if lo1 <= lo0 or la1 <= la0:
                    continue
                w = from_bounds(lo0, la0, lo1, la1, src.transform)
                h = int(round((la1 - la0) / RES))
                wd = int(round((lo1 - lo0) / RES))
                data = src.read(
                    1, window=w, out_shape=(h, wd),
                    resampling=Resampling.nearest,
                )
        r0 = int(round((LAT1 - la1) / RES))
        c0 = int(round((lo0 - LON0) / RES))
        grid[r0:r0 + h, c0:c0 + wd] = data
        filled[r0:r0 + h, c0:c0 + wd] = True
        uniq, cnt = np.unique(data, return_counts=True)
        print(tile, data.shape, f"{time.time() - t0:.0f}s", "classes", len(uniq))
    print("coverage", float(filled.mean()), "shape", grid.shape)
    np.save(RAW / "landcover_0p02.npy", grid)


if __name__ == "__main__":
    main()

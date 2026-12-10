#!/usr/bin/env python3
"""Sample ESA CCI land cover (300 m, 2020) for Latin America at 0.02°.

Output: data/raw/landcover_lac_0p02.npy covering lon -125–-20, lat -60–40.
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
LON0, LON1, LAT0, LAT1 = -125.0, -20.0, -60.0, 40.0
COLS = int(round((LON1 - LON0) / RES))
ROWS = int(round((LAT1 - LAT0) / RES))
TILES = ["S90W135", "S90W090", "S90W045",
         "S45W135", "S45W090", "S45W045",
         "N00W135", "N00W090", "N00W045"]
BASE = (
    "https://landcoverdata.blob.core.windows.net/esa-cci-lc/cog/v2.1.1/{t}/2020/"
    "C3S-LC-L4-LCCS-Map-300m-P1Y-2020-v2.1.1-{t}-lccs_class.tif"
)


def signed(url: str) -> str:
    api = "https://planetarycomputer.microsoft.com/api/sas/v1/sign?href=" + urllib.parse.quote(
        url, safe=""
    )
    last = None
    for attempt in range(6):
        try:
            with urllib.request.urlopen(api, timeout=60) as r:
                return json.load(r)["href"]
        except Exception as e:
            last = e
            time.sleep(2 + attempt)
    raise last  # type: ignore[misc]


def main() -> None:
    grid = np.zeros((ROWS, COLS), dtype=np.uint8)
    filled = np.zeros_like(grid, dtype=bool)
    for tile in TILES:
        for attempt in range(4):
            t0 = time.time()
            try:
                url = signed(BASE.format(t=tile))
                with rasterio.Env(
                    GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
                    GDAL_HTTP_TIMEOUT="90",
                    GDAL_HTTP_CONNECTTIMEOUT="20",
                ):
                    with rasterio.open(url) as src:
                        b = src.bounds
                        lo0, lo1 = max(b.left, LON0), min(b.right, LON1)
                        la0, la1 = max(b.bottom, LAT0), min(b.top, LAT1)
                        if lo1 <= lo0 or la1 <= la0:
                            data = None
                            break
                        w = from_bounds(lo0, la0, lo1, la1, src.transform)
                        h = int(round((la1 - la0) / RES))
                        wd = int(round((lo1 - lo0) / RES))
                        data = src.read(1, window=w, out_shape=(h, wd), resampling=Resampling.nearest)
                break
            except Exception as exc:  # noqa: BLE001
                print(tile, "retry", attempt + 1, str(exc)[:120])
                time.sleep(3 + 3 * attempt)
        else:
            raise RuntimeError(f"tile failed: {tile}")
        if data is None:
            continue
        r0 = int(round((LAT1 - la1) / RES))
        c0 = int(round((lo0 - LON0) / RES))
        grid[r0 : r0 + h, c0 : c0 + wd] = data
        filled[r0 : r0 + h, c0 : c0 + wd] = True
        print(tile, data.shape, f"{time.time() - t0:.0f}s")
    print("coverage", float(filled.mean()), "shape", grid.shape)
    np.save(RAW / "landcover_lac_0p02.npy", grid)


if __name__ == "__main__":
    main()

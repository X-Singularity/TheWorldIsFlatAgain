#!/usr/bin/env python3
"""Download Natural Earth 1:10m admin-1 states/provinces into data/raw/.

The `me`, `anz`, `na` and `lac` builders use this file for first-level units
of countries without a dedicated regional build (Caucasus, Pacific islands,
Greenland, Falkland Islands). It is large (about 40 MB) and is not committed;
the generated per-region JSON is.

    uv run python tools/fetch_admin1_10m.py
"""

from __future__ import annotations

import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "data" / "raw" / "ne_admin1_10m.geojson"
URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/"
    "master/geojson/ne_10m_admin_1_states_provinces.geojson"
)


def main() -> int:
    DEST.parent.mkdir(parents=True, exist_ok=True)
    if DEST.exists() and DEST.stat().st_size >= 40_000_000:
        print(f"skip {DEST.relative_to(ROOT)}")
        return 0
    for _ in range(12):
        have = DEST.stat().st_size if DEST.exists() else 0
        headers = {"User-Agent": "theworldisflatagain-build"}
        if have:
            headers["Range"] = f"bytes={have}-"
        try:
            request = urllib.request.Request(URL, headers=headers)
            with urllib.request.urlopen(request, timeout=120) as response:
                with DEST.open("ab") as fh:
                    while True:
                        chunk = response.read(1024 * 256)
                        if not chunk:
                            break
                        fh.write(chunk)
        except Exception as exc:  # noqa: BLE001 - transient network
            print(f"retry: {exc}")
            time.sleep(3)
            continue
        size = DEST.stat().st_size
        print(f"size {size / 1e6:.1f} MB")
        if size >= 40_000_000:
            break
    if not DEST.exists() or DEST.stat().st_size < 40_000_000:
        raise SystemExit("download did not complete; rerun to resume")
    print(f"wrote {DEST.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

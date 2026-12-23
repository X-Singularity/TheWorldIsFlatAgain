#!/usr/bin/env python3
"""Distribute the committed QS top-100 snapshot to each public region site.

The canonical ranking snapshot lives at ``universities/data/qs-2027-top100.json``
(extracted from the QS World University Rankings 2027 endpoint, with country ->
region mapping). Each public region gets ``data/universities.json`` containing
only the universities located in that region, plus attribution and the review
stamp. Regions with no top-100 university get an empty list so every map's
Universities page renders consistently.

Run from the repository root:

    python tools/build_universities.py
"""

from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CANONICAL = ROOT / "universities" / "data" / "qs-2027-top100.json"


def region_data_dir(rid: str) -> Path:
    if rid == "us":
        return ROOT / "web" / "data"
    return ROOT / "regions" / rid / "web" / "data"


def build() -> None:
    source = json.loads(CANONICAL.read_text(encoding="utf-8"))
    by_region: dict[str, list[dict]] = defaultdict(list)
    for entry in source["universities"]:
        rid = entry.get("region_id")
        if rid:
            by_region[rid].append(entry)

    shared_source = {
        "ranking": source["ranking"],
        "publisher": source["publisher"],
        "homepage": source["homepage"],
        "scope": source["scope"],
        "retrieved": source["retrieved"],
        "note_zh": "排名来自 QS 官方发布；本页按地区列出全球前 100 大学，大学名称以 QS 官方英文名为准。",
        "note_en": "Rankings are published by QS Quacquarelli Symonds; this page lists global top-100 universities by region using QS official English names. Check the official QS site for the latest edition and methodology.",
    }

    manifests = sorted(ROOT.glob("regions/*/region.json"))
    written = 0
    for manifest_path in manifests:
        meta = json.loads(manifest_path.read_text(encoding="utf-8"))
        if not meta.get("public", False):
            continue
        rid = meta["id"]
        data_dir = region_data_dir(rid)
        if not data_dir.is_dir():
            raise SystemExit(f"{rid}: missing data directory {data_dir.relative_to(ROOT)}")
        entries = sorted(
            by_region.get(rid, []),
            key=lambda u: (u["rank"], u["name"]),
        )
        doc = {
            "version": 1,
            "region_id": rid,
            "source": shared_source,
            "universities": [
                {
                    "rank": u["rank"],
                    "rank_display": u["rank_display"],
                    "name": u["name"],
                    "city": u["city"],
                    "country": u["country"],
                    "country_zh": u["country_zh"],
                    "url": u["url"],
                }
                for u in entries
            ],
        }
        out = data_dir / "universities.json"
        out.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        written += 1
        print(f"{rid:8} {len(entries):2d} universities → {out.relative_to(ROOT)}")
    print(f"[universities] wrote {written} regional files")

    # The visa guide page shows the same snapshot filtered by visa region.
    visa_copy = ROOT / "visa" / "data" / "universities.json"
    visa_copy.write_text(json.dumps(source, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[universities] wrote {visa_copy.relative_to(ROOT)}")


if __name__ == "__main__":
    build()

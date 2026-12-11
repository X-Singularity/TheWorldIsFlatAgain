#!/usr/bin/env python3
"""One-time import of the legacy `chinaciv` prototype into regions/.

    uv run python tools/import_regions.py --source ~/gitee/github/OpenSource/chinaciv

For every region it copies the build/fetch scripts, rewrites their path constants to
the monorepo layout, copies the generated data, and records whatever files differ
from the shared engine as per-region overrides. Re-running is safe.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGIONS = ROOT / "regions"

ZH_TITLES = {
    "china": "中国",
    "uk": "英国",
    "eu": "欧洲",
    "na": "北美",
    "me": "中东",
    "sea": "东南亚",
    "jpkr": "日本-韩国",
    "lac": "拉美",
    "anz": "澳新",
    "rus": "俄白乌",
    "sas": "南亚",
    "afr": "非洲",
    "cas": "中亚",
    "mng": "蒙古",
}

META: dict[str, dict] = {
    "china": dict(
        title="China",
        native="中国",
        description="A deployed prototype: provinces, prefectures, terrain and population lenses. See NOTICE.md for data and map-review caveats.",
        public=True,
        build="build_china.py",
        fetch=None,
        landcover="fetch_landcover.py",
    ),
    "uk": dict(
        title="United Kingdom",
        native="United Kingdom",
        description="The United Kingdom as a 4X map: terrain, cities, resources and lenses from public data.",
        public=True,
        build="build_uk.py",
        fetch="fetch_uk.py",
        landcover="fetch_landcover_eu.py",
    ),
    "eu": dict(
        title="Europe",
        native="Europe",
        description="Europe (EU27, EFTA, UK, Western Balkans, Moldova/Ukraine/Belarus) as a 4X map.",
        public=True,
        build="build_eu.py",
        fetch="fetch_eu.py",
        landcover="fetch_landcover_eu.py",
    ),
    "na": dict(
        title="North America",
        native="North America",
        description="North America (United States, Canada, Mexico) as a 4X map.",
        public=True,
        build="build_na.py",
        fetch="fetch_na.py",
        landcover="fetch_landcover_na.py",
    ),
    "me": dict(
        title="Middle East",
        native="Middle East",
        description="The Middle East (17 countries, Egypt and Turkey to Iran and Yemen) as a 4X map.",
        public=True,
        build="build_me.py",
        fetch="fetch_me.py",
        landcover="fetch_landcover_me.py",
    ),
    "sea": dict(
        title="Southeast Asia",
        native="Southeast Asia",
        description="Southeast Asia (11 countries, ASEAN ten plus Timor-Leste) as a 4X map.",
        public=True,
        build="build_sea.py",
        fetch="fetch_sea.py",
        landcover="fetch_landcover_sea.py",
    ),
    "jpkr": dict(
        title="Japan & Korea",
        native="日本・韓国",
        description="Japan and Korea as a 4X map: terrain, cities, resources and lenses from public data.",
        public=True,
        build="build_jpkr.py",
        fetch="fetch_jpkr.py",
        landcover="fetch_landcover_jpkr.py",
    ),
    "lac": dict(
        title="Latin America & the Caribbean",
        native="América Latina y el Caribe",
        description="Latin America and the Caribbean (33 countries, Mexico and Cuba to Brazil and Argentina) as a 4X map.",
        public=True,
        build="build_lac.py",
        fetch="fetch_lac.py",
        landcover="fetch_landcover_lac.py",
    ),
    "anz": dict(
        title="Australia & New Zealand",
        native="Australia & New Zealand",
        description="Australia and New Zealand as a 4X map: terrain, cities, resources and lenses.",
        public=True,
        build="build_anz.py",
        fetch="fetch_anz.py",
        landcover="fetch_landcover_anz.py",
    ),
    "rus": dict(
        title="Russia, Belarus & Ukraine",
        native="Россия · Беларусь · Украина",
        description="Russia, Belarus and Ukraine (117 first-level regions, Kaliningrad to Chukotka) as a 4X map.",
        public=True,
        build="build_rus.py",
        fetch="fetch_rus.py",
        landcover="fetch_landcover_rus.py",
    ),
    "sas": dict(
        title="South Asia",
        native="南亚",
        description="South Asia (8 countries, 142 first-level regions) as a 4X map: terrain, cities, resources and lenses.",
        public=True,
        build="build_sas.py",
        fetch="fetch_sas.py",
        landcover="fetch_landcover_sas.py",
    ),
    "afr": dict(
        title="Africa",
        native="非洲",
        description="Africa (54 countries, 774 first-level regions) as a 4X map: terrain, cities, resources and lenses.",
        public=True,
        build="build_afr.py",
        fetch="fetch_afr.py",
        landcover="fetch_landcover_afr.py",
    ),
    "cas": dict(
        title="Central Asia",
        native="中亚",
        description="Central Asia (5 countries, 47 first-level regions) as a 4X map: terrain, cities, resources and lenses.",
        public=True,
        build="build_cas.py",
        fetch="fetch_cas.py",
        landcover="fetch_landcover_cas.py",
    ),
    "mng": dict(
        title="Mongolia",
        native="Монгол улс",
        description="Mongolia (22 first-level regions) as a 4X map: terrain, cities, resources and lenses from public data.",
        public=True,
        build="build_mng.py",
        fetch="fetch_mng.py",
        landcover="fetch_landcover_mng.py",
    ),
}


def patch_script(src: Path, dest: Path, rid: str) -> None:
    text = src.read_text(encoding="utf-8")
    text = text.replace(
        "ROOT = Path(__file__).resolve().parent",
        "ROOT = Path(__file__).resolve().parents[2]  # repository root",
    )
    text = re.sub(
        r'OUT = ROOT / "web[^"]*" / "data"',
        f'OUT = ROOT / "regions" / "{rid}" / "web" / "data"',
        text,
    )
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(text, encoding="utf-8")


# The legacy pages were built for an internal host and product. The assembler rewrites the
# canonical/og URLs from SITE_BASE_URL anyway, but committed source should be clean too.
BRAND_REPLACEMENTS = [
    ("http://118.31.13.196", "https://x-singularity.github.io/TheWorldIsFlatAgain"),
    ("(Cicadia, 118.31.13.196)", "(TheWorldIsFlatAgain)"),
    ('content="Cicadia"', 'content="TheWorldIsFlatAgain"'),
    ("Cicadia embeds this page", "The host page embeds this page"),
    ("Cicadia bilingual overlay", "Bilingual overlay"),
    ("Internal prototype for Cicadia:", "Prototype:"),
    ("Internal prototype for Cicadia.", "Prototype."),
]


def sanitize(text: str) -> str:
    for old, new in BRAND_REPLACEMENTS:
        text = text.replace(old, new)
    return text


def copy_overrides(base: Path, region_web: Path, dest: Path) -> int:
    """Copy every file in region_web that differs from (or is absent in) base."""
    n = 0
    skip = {"data", "dev", "__pycache__"}
    text_suffixes = {".html", ".md", ".js"}
    for f in region_web.rglob("*"):
        if not f.is_file():
            continue
        rel = f.relative_to(region_web)
        if rel.parts[0] in skip or f.suffix == ".pyc":
            continue
        b = base / rel
        if b.exists() and b.read_bytes() == f.read_bytes():
            continue
        out = dest / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        if f.suffix in text_suffixes:
            out.write_text(sanitize(f.read_text(encoding="utf-8")), encoding="utf-8")
        else:
            shutil.copy2(f, out)
        n += 1
    return n


def region_web_dir(source: Path, rid: str) -> Path:
    return source / ("web" if rid == "china" else f"web-{rid}")


def write_readme(rid: str, meta: dict) -> None:
    title = meta["title"]
    build = meta["build"]
    lines = [
        f"# {title}",
        "",
        meta["description"],
        "",
        "## Build",
        "",
        "```bash",
        f"uv run --group regions python -m pipeline region build {rid}",
        "```",
        "",
        f"The builder is `{build}`. It reads the shared `data/raw/` cache and writes",
        f"`regions/{rid}/web/data/*.json`, which is committed for public regions.",
        "",
    ]
    if meta.get("fetch"):
        lines += [
            "## Fetch",
            "",
            "```bash",
            f"uv run --group regions python -m pipeline region fetch {rid}",
            "```",
            "",
            f"Downloader: `{meta['fetch']}`.",
            "",
        ]
    if meta.get("landcover"):
        lines += [
            "Land cover (optional, slow):",
            "",
            "```bash",
            f"uv run --group regions --group landcover python -m pipeline region landcover {rid}",
            "```",
            "",
            f"Fetcher: `{meta['landcover']}`.",
            "",
        ]
    if rid == "china":
        lines += [
            "## Scope",
            "",
            "**Deployed as a prototype.** The generated data is committed and the site is deployed.",
            "It embeds DataV-derived geometry licensed for local prototypes and has not gone through",
            "standard-map review (审图号); its boundaries are not the official depiction. See the",
            "repository `NOTICE.md` before changing the data or deployment.",
            "",
        ]
    lines += [
        "## Bilingual names",
        "",
        "After a rebuild, re-apply the bilingual region and city names:",
        "",
        "```bash",
        "uv run python regions/_locale/apply_names.py",
        "```",
        "",
    ]
    (REGIONS / rid / "README.md").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", type=Path, required=True, help="path to the chinaciv checkout")
    ap.add_argument(
        "--only",
        action="append",
        default=[],
        metavar="ID",
        help="import only these regions (repeatable); default is all",
    )
    args = ap.parse_args()
    source: Path = args.source.resolve()
    base_web = source / "web"
    unknown = [rid for rid in args.only if rid not in META]
    if unknown:
        raise SystemExit(f"unknown region(s): {', '.join(unknown)}")
    selected = {rid: META[rid] for rid in args.only} if args.only else META

    REGIONS.mkdir(exist_ok=True)
    shutil.copy2(source / "tables.json", ROOT / "tables.json")

    for rid, meta in selected.items():
        rdir = REGIONS / rid
        (rdir / "web" / "data").mkdir(parents=True, exist_ok=True)
        rweb = region_web_dir(source, rid)

        # Generated data (committed for every public region).
        if (rweb / "data").exists():
            shutil.copytree(rweb / "data", rdir / "web" / "data", dirs_exist_ok=True)

        # Overrides, for every file that differs from the shared engine.
        n_over = 0
        if rid != "china":
            n_over = copy_overrides(base_web, rweb, rdir / "web" / "overrides")

        # Scripts, with the monorepo paths patched in.
        patch_script(source / meta["build"], rdir / meta["build"], rid)
        if meta.get("fetch"):
            patch_script(source / meta["fetch"], rdir / meta["fetch"], rid)
        lc_dest = None
        if meta.get("landcover"):
            lc_dest = Path(meta["landcover"]).name  # scripts are flat in the legacy checkout
            patch_script(source / lc_dest, rdir / lc_dest, rid)

        manifest = {
            "id": rid,
            "title": meta["title"],
            "native": meta["native"],
            "title_zh": ZH_TITLES.get(rid, meta["title"]),
            "description": meta["description"],
            "site_title": "中国战略地图 — 真实数据" if rid == "china" else f"{meta['title']} — TheWorldIsFlatAgain",
            # The engine's static strings are Chinese; default to it until the overlay is complete.
            "default_lang": "zh",
            "public": meta["public"],
            "scripts": {
                k: v
                for k, v in (("build", meta["build"]), ("fetch", meta.get("fetch")), ("landcover", lc_dest))
                if v
            },
        }
        (rdir / "region.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        write_readme(rid, meta)
        data_mb = sum(f.stat().st_size for f in (rdir / "web" / "data").rglob("*") if f.is_file()) / 1e6
        print(f"{rid:6} data {data_mb:5.1f} MB  overrides {n_over:2}  scripts {', '.join(manifest['scripts'].values())}")


if __name__ == "__main__":
    main()

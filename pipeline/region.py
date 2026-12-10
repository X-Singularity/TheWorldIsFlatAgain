"""Commands for the regional pipelines under regions/<id>/.

Each region is a small standalone Python program (the imported chinaciv scripts),
described by regions/<id>/region.json. This module is only a dispatcher: it runs
the script the manifest names, with the repository root as the working directory,
so every region can share the same data/raw/ download cache.

  region list
  region fetch    <id> [<id> ...]   run the region's fetch script(s)
  region landcover <id> [...]       fetch/resample land cover
  region build    <id> [<id> ...]   run the region's build script
  region all      <id> [<id> ...]   fetch (when present) + build
  region serve    <id>              assemble and serve the region's site

The US is the built-in region: `region build us` delegates to the original
`pipeline build`, and its site is web/ itself.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

from .core.paths import ROOT

REGIONS = ROOT / "regions"


def region_ids() -> list[str]:
    return sorted((p.parent.name for p in REGIONS.glob("*/region.json")), key=lambda r: (r != "us", r))


def load_meta(rid: str) -> dict:
    path = REGIONS / rid / "region.json"
    if not path.exists():
        known = ", ".join(region_ids()) or "none"
        sys.exit(f"unknown region: {rid}  (known: {known})")
    return json.loads(path.read_text(encoding="utf-8"))


def script_path(rid: str, kind: str) -> Path | None:
    meta = load_meta(rid)
    name = meta.get("scripts", {}).get(kind)
    return REGIONS / rid / name if name else None


def run(rid: str, kind: str) -> None:
    if rid == "us":
        if kind == "build":
            subprocess.run([sys.executable, "-m", "pipeline", "build"], cwd=ROOT, check=True)
        elif kind in {"fetch", "all"}:
            subprocess.run([sys.executable, "-m", "pipeline", "all"], cwd=ROOT, check=True)
        else:
            sys.exit(f"us: {kind} is handled by `python -m pipeline {kind}`")
        return

    path = script_path(rid, kind)
    if path is None:
        sys.exit(f"{rid}: no '{kind}' script in regions/{rid}/region.json")
    if not path.exists():
        sys.exit(f"{rid}: script not found: {path.relative_to(ROOT)}")
    print(f"[region {rid}] {kind}: {path.relative_to(ROOT)}")
    subprocess.run([sys.executable, str(path)], cwd=ROOT, check=True)


def cmd_list() -> None:
    print("regions:")
    print(f"  {'id':10} {'public':7} title")
    for rid in region_ids():
        meta = load_meta(rid)
        public = "yes" if meta.get("public") else "local"
        print(f"  {rid:10} {public:7} {meta.get('title', rid)}")


def main(argv: list[str]) -> int:
    if not argv or argv[0] == "list":
        cmd_list()
        return 0
    kind, *rids = argv
    if kind not in {"fetch", "landcover", "build", "all", "serve"}:
        sys.exit("region: expected list, fetch, landcover, build, all or serve")
    if not rids:
        sys.exit(f"region {kind}: name at least one region")
    if kind == "serve":
        from .site import assemble, DEFAULT_OUT, serve_dir

        rid = rids[0]
        dest = assemble(load_meta(rid), DEFAULT_OUT)
        serve_dir(dest)
        return 0
    for rid in rids:
        if kind == "all":
            if rid == "us":
                run("us", "all")
                continue
            meta = load_meta(rid)
            for step in ("fetch", "landcover"):
                if meta.get("scripts", {}).get(step):
                    run(rid, step)
            run(rid, "build")
        else:
            run(rid, kind)
    return 0

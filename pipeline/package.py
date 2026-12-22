"""Build the deploy package: one file, theworldisflatagain.zip in the project root.

It unzips to a theworldisflatagain/ folder holding every public static site (assembled
exactly like the GitHub Pages workflow builds it) and the source code as
theworldisflatagain-source.zip, so anyone can download, run and remix it. Both zips are
deterministic (sorted entries, fixed timestamps): rebuilding from unchanged files gives
byte-identical archives.
"""

from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

from .core.paths import ROOT
from .site import DEFAULT_OUT, cmd_build

NAME = "theworldisflatagain"
DIST = ROOT / "dist"
SITE = DIST / NAME
SOURCE_ZIP = f"{NAME}-source.zip"

# What goes into the source zip (relative to ROOT). Downloads, caches and build output are
# left out: anyone can recreate them with the fetch/build commands.
SOURCE_ITEMS = [
    "README.md",
    "CONTRIBUTING.md",
    "CHANGELOG.md",
    "CODE_OF_CONDUCT.md",
    "LICENSE",
    "NOTICE.md",
    "LICENSES",
    "pyproject.toml",
    "uv.lock",
    ".gitignore",
    ".gitmessage",
    ".githooks",
    ".github",
    "docs",
    "pipeline",
    "tests",
    "regions",
    "engine",
    "web",
    "world",
    "visa",
    "universities",
    "tools",
    "tables.json",
]
SKIP_NAMES = {"__pycache__", ".DS_Store", ".venv"}
SKIP_SUFFIXES = {".pyc", ".part"}
# Optional per-prefix exclusions for material that must not be packaged. The 66.7 MB
# VisitTheUSA.pdf is already included in the assembled site bundle; do not carry a second
# copy inside the source zip.
SKIP_PATHS: set[tuple[str, ...]] = {("visa", "files", "VisitTheUSA.pdf")}

ZIP_TIME = (2026, 1, 1, 0, 0, 0)


def _files(base: Path, rel_items, skip_paths=()):
    for item in rel_items:
        p = base / item
        if p.is_file():
            yield p
        elif p.is_dir():
            for f in sorted(p.rglob("*")):
                rel = f.relative_to(base)
                if not f.is_file() or (SKIP_NAMES & set(rel.parts)) or f.suffix in SKIP_SUFFIXES:
                    continue
                if any(rel.parts[: len(prefix)] == prefix for prefix in skip_paths):
                    continue
                yield f


def _zip(path: Path, files, base: Path, prefix: str) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".zip.part")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in sorted(set(files), key=lambda f: f.relative_to(base).as_posix()):
            info = zipfile.ZipInfo(f"{prefix}/{f.relative_to(base).as_posix()}", ZIP_TIME)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, f.read_bytes(), compresslevel=9)
    tmp.replace(path)
    return path.stat().st_size


def cmd_package() -> None:
    # Assemble the same public sites the Pages workflow publishes, including China.
    # Start from a clean output so a stale local preview cannot leak into the package.
    if DEFAULT_OUT.exists():
        shutil.rmtree(DEFAULT_OUT)
    cmd_build([], DEFAULT_OUT)
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.parent.mkdir(parents=True, exist_ok=True)

    # 1. The sites.
    n_site = 0
    for f in _files(DEFAULT_OUT, ["."]):
        dst = SITE / f.relative_to(DEFAULT_OUT)
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dst)
        n_site += 1

    # 2. The source code, served next to the sites.
    src_files = list(_files(ROOT, SOURCE_ITEMS, SKIP_PATHS))
    src_size = _zip(SITE / SOURCE_ZIP, src_files, ROOT, NAME)

    # 3. The whole package as one zip, for uploading.
    bundle = ROOT / f"{NAME}.zip"
    site_size = _zip(bundle, _files(SITE, ["."]), SITE, NAME)

    mb = lambda b: f"{b / 1e6:.1f} MB"
    print(f"{bundle.name}  ({mb(site_size)})  ← upload this: it unzips to {NAME}/ ({n_site} site files + {SOURCE_ZIP})")
    print(f"  {SOURCE_ZIP}: {len(src_files)} files, {mb(src_size)}")

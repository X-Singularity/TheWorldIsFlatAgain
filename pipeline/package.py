"""Build the release artifacts in the project root.

Three separate files keep each download small:

* ``theworldisflatagain-site.zip`` — the assembled public sites (same output as GitHub
  Pages), excluding the large PDF so the website zip stays small;
* ``theworldisflatagain-source.zip`` — the source code, without downloads/caches or the
  PDF;
* ``VisitTheUSA.pdf`` — the US guide's further-reading PDF, uploaded separately.

All zip files are deterministic (sorted entries, fixed timestamps): rebuilding from
unchanged files gives byte-identical archives.
"""

from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

from .core.paths import ROOT
from .site import DEFAULT_OUT, cmd_build

NAME = "theworldisflatagain"
SITE_ZIP = f"{NAME}-site.zip"
SOURCE_ZIP = f"{NAME}-source.zip"
PDF_NAME = "VisitTheUSA.pdf"
PDF_REL = ("visa", "files", PDF_NAME)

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
    "yqbao",
    "universities",
    "tools",
    "tables.json",
]
SKIP_NAMES = {"__pycache__", ".DS_Store", ".venv"}
SKIP_SUFFIXES = {".pyc", ".part"}
# Per-prefix exclusions for material packaged separately. The 66.7 MB VisitTheUSA.pdf is
# uploaded as its own release asset; keep it out of both zips to keep them small. The
# other reference PDFs under visa/files are part of the assembled site; exclude them
# from the source archive so they are not duplicated there.
SKIP_PATHS: set[tuple[str, ...]] = {
    PDF_REL,
    ("visa", "files", "us", "i-765.pdf"),
    ("visa", "files", "us", "i-765-instructions.pdf"),
    ("visa", "files", "us", "i-765ws.pdf"),
    ("visa", "files", "us", "ds-160-change-barcode-cn.pdf"),
    ("visa", "files", "us", "educationusa-undergraduate-study.pdf"),
    ("visa", "files", "us", "educationusa-define-priorities-short-term.pdf"),
}
SITE_SKIP_PATHS: set[tuple[str, ...]] = {PDF_REL}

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

    # 1. The sites (without the separately uploaded PDF).
    site_files = list(_files(DEFAULT_OUT, ["."], SITE_SKIP_PATHS))
    site_zip = ROOT / SITE_ZIP
    site_size = _zip(site_zip, site_files, DEFAULT_OUT, NAME)

    # 2. The source code.
    src_files = list(_files(ROOT, SOURCE_ITEMS, SKIP_PATHS))
    source_zip = ROOT / SOURCE_ZIP
    src_size = _zip(source_zip, src_files, ROOT, NAME)

    # 3. The US guide's PDF, as its own release asset.
    pdf_src = ROOT.joinpath(*PDF_REL)
    pdf_out = ROOT / PDF_NAME
    if pdf_src.exists():
        shutil.copy2(pdf_src, pdf_out)

    mb = lambda b: f"{b / 1e6:.1f} MB"
    print(f"{site_zip.name}  ({mb(site_size)})  ← upload this: it unzips to {NAME}/ ({len(site_files)} site files)")
    print(f"{source_zip.name}  ({mb(src_size)}): {len(src_files)} files")
    if pdf_src.exists():
        print(f"{pdf_out.name}  ({mb(pdf_out.stat().st_size)})  ← upload this separately")


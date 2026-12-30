"""Assemble the static sites: one shared engine, one first-level path per region.

The browser engine lives once, in web/ for the US (data included) and in engine/ for
the regional sites. Every other region is that engine plus its own generated data and
a small set of override files, so we do not commit ten copies of the JavaScript:

  web/                                  US site: the upstream usaciv engine + US data
  engine/                               shared engine for the regional sites (no data)
  regions/<id>/web/data/                generated JSON for the region
  regions/<id>/web/overrides/           files that replace the engine's, by same path
  _site/                                output: landing page + <id>/ per region

Only regions marked "public": true in region.json are assembled when no names are
given; a region marked non-public (none today) stays out of the public deploy.
"""

from __future__ import annotations

import functools
import html
import http.server
import json
import os
import re
import shutil
import sys
from pathlib import Path

from .core.paths import ROOT, WEB

REGIONS = ROOT / "regions"
ENGINE = ROOT / "engine"  # shared regional engine; web/ is the US engine + data
WORLD = ROOT / "world"  # standalone world overview (pre-projected SVG paths)
VISA = ROOT / "visa"  # standalone visa application guides
YQBAO = ROOT / "yqbao"  # installable visa-assistant PWA (易签宝)
DEFAULT_OUT = ROOT / "_site"

# Absolute base for canonical / og:url / og:image. Crawlers need absolute URLs, so this is
# configurable for forks:  SITE_BASE_URL=https://example.github.io/MyFork  (no trailing slash).
SITE_BASE_URL = os.environ.get("SITE_BASE_URL", "https://x-singularity.github.io/TheWorldIsFlatAgain").rstrip("/")

# Never published: generated data is per region, dev pages are for local work only.
SKIP_ENGINE_TOP = {"data", "dev"}


def load_meta(rid: str) -> dict:
    path = REGIONS / rid / "region.json"
    if not path.exists():
        sys.exit(f"unknown region: {rid}")
    return json.loads(path.read_text(encoding="utf-8"))


def all_meta() -> dict[str, dict]:
    metas = {p.parent.name: json.loads(p.read_text(encoding="utf-8")) for p in REGIONS.glob("*/region.json")}
    return dict(sorted(metas.items(), key=lambda kv: (kv[0] != "us", kv[0])))


def label(path: Path) -> str:
    """A path for display: repo-relative when inside the repo, absolute otherwise."""
    path = Path(path).resolve()
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def copy_tree(src: Path, dest: Path) -> int:
    n = 0
    for f in sorted(src.rglob("*")):
        if f.is_file() and f.suffix not in {".pyc"} and "__pycache__" not in f.relative_to(src).parts:
            dst = dest / f.relative_to(src)
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, dst)
            n += 1
    return n


def copy_engine(dest: Path, source: Path = WEB, include_data: bool = False) -> int:
    n = 0
    for f in sorted(source.rglob("*")):
        if not f.is_file():
            continue
        rel = f.relative_to(source)
        if rel.parts[0] in SKIP_ENGINE_TOP and not (include_data and rel.parts[0] == "data"):
            continue
        if "__pycache__" in rel.parts or f.suffix == ".pyc":
            continue
        dst = dest / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dst)
        n += 1
    return n


def write_tianditu_config(dest: Path) -> None:
    """Write the browser key for the China official-basemap page.

    ``TIANDITU_KEY`` is a referer-restricted browser key supplied at build time.
    An empty value is fine: the page shows setup instructions instead of the map.
    The key is written only into the assembled output, never the source tree.
    """
    page = dest / "official" / "config.js"
    if not page.parent.is_dir():
        return
    key = os.environ.get("TIANDITU_KEY", "").strip()
    page.write_text(f"window.TIANDITU_KEY = {json.dumps(key)};\n", encoding="utf-8")


def assemble(meta: dict, out: Path = DEFAULT_OUT) -> Path:
    """Write one region's site to <out>/<id>/ and return that directory."""
    rid = meta["id"]
    out = Path(out).resolve()
    dest = out / rid
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)

    if rid == "us":
        copy_engine(dest, WEB, include_data=True)
    else:
        if not ENGINE.exists():
            sys.exit(f"missing shared regional engine at {ENGINE.relative_to(ROOT)}")
        copy_engine(dest, ENGINE)
        overrides = REGIONS / rid / "web" / "overrides"
        if overrides.exists():
            copy_tree(overrides, dest)
        data = REGIONS / rid / "web" / "data"
        if not data.exists() or not any(data.glob("*.json")):
            sys.exit(f"{rid}: no generated data at {data.relative_to(ROOT)} — run `python -m pipeline region build {rid}`")
        copy_tree(data, dest / "data")

    write_tianditu_config(dest)
    rewrite_head(dest, meta)
    if rid != "us":
        rewrite_brand(dest, meta)
    rewrite_home_links(dest)
    rewrite_visa_link(dest, meta)
    rewrite_compliance(dest, meta)

    if not meta.get("public", False):
        # Non-public region (none today): keep it out of search engines even if someone
        # serves _site/ by hand.
        (dest / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
    return dest


def assemble_world(out: Path = DEFAULT_OUT) -> Path:
    """Copy the standalone world overview (HTML/CSS/JS + committed data)."""
    out = Path(out).resolve()
    dest = out / "world"
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)
    for name in ("index.html", "world.css", "world.js"):
        shutil.copy2(WORLD / name, dest / name)
    copy_tree(WORLD / "data", dest / "data")
    return dest


def assemble_visa(out: Path = DEFAULT_OUT) -> Path:
    """Copy the standalone visa-guide page (HTML/CSS/JS + committed JSON)."""
    out = Path(out).resolve()
    dest = out / "visa"
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)
    for name in ("index.html", "plan.html", "form.html", "scan.html", "interview.html", "letters.html", "prepare.html", "status.html", "visa.css", "visa.js", "plan.css", "plan.js", "form.css", "form.js", "scan.css", "scan.js", "interview.css", "interview.js", "letters.css", "letters.js", "prepare.css", "prepare.js", "status.css", "status.js", "local-backup.js", "timeline-ics.js", "native-share.js"):
        shutil.copy2(VISA / name, dest / name)
    copy_tree(VISA / "data", dest / "data")
    if (VISA / "files").exists():
        copy_tree(VISA / "files", dest / "files")
    return dest


def assemble_yqbao(out: Path = DEFAULT_OUT) -> Path:
    """Copy the installable 易签宝 PWA (shell, icons and service worker)."""
    out = Path(out).resolve()
    dest = out / "yqbao"
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)
    for name in ("index.html", "app.css", "app.js", "manifest.webmanifest", "sw.js", "privacy.html"):
        shutil.copy2(YQBAO / name, dest / name)
    copy_tree(YQBAO / "icons", dest / "icons")
    return dest


def visa_guide_ids() -> set[str]:
    path = VISA / "data" / "guides.json"
    if not path.exists():
        return set()
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return set()
    return {g.get("id") for g in data.get("guides", []) if g.get("id")}


def visa_guide_data() -> dict:
    """Load guides.json tolerantly; the site still builds if it is unavailable."""
    path = VISA / "data" / "guides.json"
    if not path.exists():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def guide_update_date(guide: dict) -> str:
    """Extract the ISO review date from a guide's updated_zh/updated_en stamp."""
    for key in ("updated_zh", "updated_en"):
        match = re.search(r"\d{4}-\d{2}-\d{2}", str(guide.get(key, "")))
        if match:
            return match.group(0)
    return ""


def visa_guide_updates(data: dict | None = None) -> dict[str, str]:
    """Map map-backed region ids to their guide's review date."""
    payload = data if data is not None else visa_guide_data()
    updates: dict[str, str] = {}
    for guide in payload.get("guides", []):
        if not isinstance(guide, dict):
            continue
        rid = guide.get("region_id")
        date = guide_update_date(guide)
        if rid and date:
            updates[rid] = date
    return updates


def rewrite_home_links(dest: Path) -> None:
    """Add top-bar links from a region map back to the overview and landing page."""
    page = dest / "index.html"
    if not page.exists():
        return
    doc = page.read_text(encoding="utf-8")
    if 'id="btn-world"' in doc:
        return
    links = (
        '<a id="btn-world" class="btn" href="../world/" title="World overview / 世界总图">'
        '<span aria-hidden="true">🌍</span>'
        '<span class="lbl" data-zh="世界总图" data-en="World overview">世界总图</span></a>\n      '
        '<a id="btn-home" class="btn" href="../" title="Home / 首页">'
        '<span aria-hidden="true">🏠</span>'
        '<span class="lbl" data-zh="首页" data-en="Home">首页</span></a>\n      '
    )
    marker = '<button id="btn-share"'
    if marker not in doc:
        return
    doc = doc.replace(marker, links + marker, 1)
    page.write_text(doc, encoding="utf-8")


def rewrite_visa_link(dest: Path, meta: dict) -> None:
    """Add the top-bar link from a region map to the visa guides page."""
    page = dest / "index.html"
    if not page.exists():
        return
    doc = page.read_text(encoding="utf-8")
    if 'id="btn-visa"' in doc:
        return
    rid = meta.get("id", "")
    href = f"../visa/?guide={rid}" if rid in visa_guide_ids() else "../visa/"
    updated = visa_guide_updates().get(rid, "")
    title = f"Visa application guides · updated {updated}" if updated else "Visa application guides"
    link = (
        f'<a id="btn-visa" class="btn" href="{html.escape(href, quote=True)}" '
        f'title="{html.escape(title, quote=True)}" aria-label="{html.escape(title, quote=True)}">'
        '<span aria-hidden="true">🛂</span><span class="lbl">Visa guide</span></a>'
    )
    marker = '<button id="btn-share"'
    if marker not in doc:
        return
    doc = doc.replace(marker, link + "\n      " + marker, 1)
    page.write_text(doc, encoding="utf-8")


def rewrite_brand(dest: Path, meta: dict) -> None:
    """Make the top-bar region name bilingual.

    The regional pages carry a Chinese `.brand-text`; add data-zh/data-en from
    region.json and load the shared script that picks one for the current language.
    """
    page = dest / "index.html"
    if not page.exists():
        return
    doc = page.read_text(encoding="utf-8")
    zh = meta.get("title_zh") or meta.get("native") or meta.get("title", "")
    en = meta.get("title", "")
    # The shared engine's placeholder title/ARIA are generic; fill them from the
    # region manifest so a screen reader (and hover text) names the right place.
    en_attr = html.escape(en, quote=True)
    doc = re.sub(
        r'(<div class="brand" title=")[^"]*(")',
        lambda m: m.group(1) + en_attr + m.group(2),
        doc,
        count=1,
    )
    doc = re.sub(
        r'(<canvas id="map" role="img" aria-label=")[^"]*(")',
        lambda m: m.group(1) + f"Hex map of {en_attr}" + m.group(2),
        doc,
        count=1,
    )
    if 'class="brand-text"' in doc and "data-zh=" not in doc:
        doc = re.sub(
            r'<span class="brand-text">([^<]*)</span>',
            lambda m: (
                f'<span class="brand-text" data-zh="{html.escape(zh, quote=True)}" '
                f'data-en="{html.escape(en, quote=True)}">{m.group(1)}</span>'
            ),
            doc,
            count=1,
        )
    if "js/region-names.js" not in doc:
        marker = '<script type="module"'
        if marker in doc:
            doc = doc.replace(marker, '<script src="js/region-names.js"></script>\n  ' + marker, 1)
        else:
            doc = doc.replace("</body>", '  <script src="js/region-names.js"></script>\n</body>')
    page.write_text(doc, encoding="utf-8")


COMPLIANCE_FIELDS = ("review_number", "attribution")


def rewrite_compliance(dest: Path, meta: dict) -> None:
    """Swap the prototype banner for an approved map-review notice.

    Enabling ``compliance`` in region.json does not make a map compliant by itself:
    the data must come from an approved source and the map must have passed review.
    This only makes the required notice part of the build, and refuses to render a
    half-configured notice.
    """
    compliance = meta.get("compliance") or {}
    if not compliance.get("enabled", False):
        return
    missing = [key for key in COMPLIANCE_FIELDS if not str(compliance.get(key, "")).strip()]
    if missing:
        sys.exit(f"{meta['id']}: compliance.enabled needs {', '.join(missing)} in region.json")

    page = dest / "index.html"
    if not page.exists():
        return
    review = str(compliance["review_number"]).strip()
    attribution = str(compliance["attribution"]).strip()
    text = f"审图号：{review} · {attribution} · Map review no. {review}"
    doc = page.read_text(encoding="utf-8")
    pattern = re.compile(r'(<div id="map-notice"[^>]*>).*?(</div>)', re.S)
    if pattern.search(doc):
        doc = pattern.sub(lambda m: m.group(1) + html.escape(text) + m.group(2), doc, count=1)
    else:
        banner = (
            '<div id="map-notice" role="note" style="position:fixed;left:12px;bottom:12px;'
            "z-index:9999;max-width:360px;padding:8px 12px;border-radius:8px;"
            "background:rgba(20,30,40,.88);color:#e8eef4;font:12px/1.45 system-ui,sans-serif;"
            'border:1px solid #4b5f72;pointer-events:none">' + html.escape(text) + "</div>\n  "
        )
        doc = doc.replace('<div id="loading">', banner + '<div id="loading">', 1)
    page.write_text(doc, encoding="utf-8")


def _set_meta(doc: str, attr: str, key: str, value: str) -> str:
    pattern = rf'(<meta {attr}="{re.escape(key)}" content=")[^"]*(")'
    return re.sub(
        pattern,
        lambda m: m.group(1) + html.escape(value, quote=True) + m.group(2),
        doc,
        count=1,
    )


def rewrite_head(dest: Path, meta: dict) -> None:
    """Set canonical/social URLs, titles, descriptions and the default UI language.

    The imported pages carry whatever absolute URL, title and language they were built
    with. Keep the identity in region.json and apply it here, so a fork changes only
    SITE_BASE_URL and the manifest.
    """
    rid = meta["id"]
    lang = meta.get("default_lang", "en")
    title = meta.get("site_title") or f"{meta.get('title', rid)} — TheWorldIsFlatAgain"
    desc = meta.get("description", "")

    page = dest / "index.html"
    if page.exists():
        base = f"{SITE_BASE_URL}/{rid}/"
        image = f"{base}og-image.png"
        doc = page.read_text(encoding="utf-8")
        doc = re.sub(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + base + m.group(2), doc)
        doc = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + base + m.group(2), doc)
        doc = re.sub(r'(<meta property="og:image" content=")[^"]*(")', lambda m: m.group(1) + image + m.group(2), doc)
        doc = re.sub(r'(<meta name="twitter:image" content=")[^"]*(")', lambda m: m.group(1) + image + m.group(2), doc)
        doc = re.sub(r"<title>.*?</title>", lambda m: "<title>" + html.escape(title) + "</title>", doc, count=1, flags=re.S)
        doc = re.sub(r'<html lang="[^"]*"', f'<html lang="{lang}"', doc, count=1)
        doc = _set_meta(doc, "name", "description", desc)
        doc = _set_meta(doc, "property", "og:title", title)
        doc = _set_meta(doc, "property", "og:description", desc)
        doc = _set_meta(doc, "property", "og:image:alt", title)
        doc = _set_meta(doc, "name", "twitter:title", title)
        doc = _set_meta(doc, "name", "twitter:description", desc)
        doc = _set_meta(doc, "name", "twitter:image:alt", title)
        page.write_text(doc, encoding="utf-8")

    i18n = dest / "js" / "i18n.js"
    if i18n.exists() and meta.get("default_lang"):
        text = i18n.read_text(encoding="utf-8")
        patched = text.replace('? stored : "zh";', f'? stored : "{lang}";')
        if patched != text:
            i18n.write_text(patched, encoding="utf-8")


LANDING_CSS = """
:root { color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; background: #10161c; color: #e7edf3;
       font: 16px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
.topbar { display: flex; align-items: center; justify-content: space-between; gap: 14px;
          flex-wrap: wrap; padding: 14px 24px; border-bottom: 1px solid #26333f;
          background: rgba(16, 22, 28, .88); position: sticky; top: 0; z-index: 5;
          backdrop-filter: blur(8px); }
.brand { color: #e7edf3; text-decoration: none; font-weight: 650; letter-spacing: .01em; white-space: nowrap; }
.brand span { color: #c9a45c; margin-right: 4px; }
.topnav { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: flex-end; }
.topnav a { color: #9fb0c0; font-size: 13px; text-decoration: none; white-space: nowrap; }
.topnav a:hover { color: #e7edf3; }
.topsearch { display: flex; align-items: center; gap: 6px; }
.topsearch input {
  width: 170px; border: 1px solid #26333f; background: #17212b; color: #e7edf3;
  border-radius: 7px; padding: 5px 8px; font: 12px ui-sans-serif, system-ui, sans-serif; outline: none;
}
.topsearch input:focus { border-color: #c9a45c; }
.topsearch button {
  border: 1px solid #26333f; background: #17212b; color: #d6c08a; border-radius: 7px;
  padding: 5px 8px; font: 600 12px/1 ui-sans-serif, system-ui, sans-serif; cursor: pointer;
}
.topsearch button:hover { border-color: #c9a45c; }
.lang { border: 1px solid #26333f; background: #17212b; color: #d6c08a; border-radius: 7px;
        padding: 5px 10px; font: 600 12px/1 ui-sans-serif, system-ui, sans-serif; cursor: pointer; }
.lang:hover { border-color: #c9a45c; }
main { max-width: 980px; margin: 0 auto; padding: 36px 24px 48px; }
h1 { margin: 0 0 6px; font-size: 40px; letter-spacing: -1px; }
p.slogan { margin: 0 0 12px; color: #d6c08a; font-size: 18px; font-weight: 600; }
p.lede { margin: 0 0 32px; color: #9fb0c0; max-width: 62ch; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.card { display: flex; flex-direction: column; gap: 4px; padding: 18px 20px; border: 1px solid #26333f;
        border-radius: 12px; background: #17212b; color: inherit; text-decoration: none; transition: .15s; }
.card:hover { border-color: #4b8fd1; background: #1b2835; transform: translateY(-2px); }
.card .t { font-size: 19px; font-weight: 650; }
.card .n { color: #8fa4b8; font-size: 13px; }
.card .d { margin-top: 8px; color: #c3d0dc; font-size: 14px; }
.card .u { margin-top: 6px; color: #7f93a6; font-size: 12px; }
.card.world { grid-column: 1 / -1; border-color: #3a5368;
              background: linear-gradient(120deg, #1a2c3b, #15222c 60%, #201f18); }
.card.visa { grid-column: 1 / -1; border-color: #3a4c3f;
             background: linear-gradient(120deg, #1b2a24, #15211f 60%, #1d1f18); }
.card.app { grid-column: 1 / -1; border-color: #4b4030;
            background: linear-gradient(120deg, #2b2418, #1d1a15 60%, #152022); }
.card.world .t { font-size: 23px; }
.card.app .t { font-size: 23px; }
.quick-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 16px 0 0;
              color: #9fb0c0; font-size: 13px; }
.quick-tags a { border: 1px solid #26333f; background: #17212b; color: #d6c08a; border-radius: 999px;
                padding: 4px 10px; font-size: 12px; text-decoration: none; }
.quick-tags a:hover { border-color: #c9a45c; color: #e7edf3; }
.compliance { margin: 18px 0 0; color: #9fb0c0; font-size: 14px; }
.compliance a { color: #7fb6e6; }
footer { margin-top: 40px; color: #7f93a6; font-size: 14px; }
footer a { color: #7fb6e6; }
@media (max-width: 640px) {
  .topbar { padding: 12px 16px; }
  .topnav { gap: 10px; }
  main { padding: 24px 16px 36px; }
  h1 { font-size: 32px; }
}
"""

LANDING_JS = """
(() => {
  const KEY = "usaciv.lang";
  const qp = new URLSearchParams(location.search).get("lang");
  const stored = localStorage.getItem(KEY);
  let lang = qp === "zh" || qp === "en" ? qp : stored === "zh" || stored === "en" ? stored : "zh";
  if (qp === "zh" || qp === "en") localStorage.setItem(KEY, qp);
  const button = document.getElementById("lang");
  function apply() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh][data-en]")) {
      el.textContent = lang === "zh" ? el.dataset.zh : el.dataset.en;
    }
    for (const el of document.querySelectorAll("[data-zh-placeholder][data-en-placeholder]")) {
      el.placeholder = lang === "zh" ? el.dataset.zhPlaceholder : el.dataset.enPlaceholder;
    }
    for (const el of document.querySelectorAll("[data-zh-aria][data-en-aria]")) {
      el.setAttribute("aria-label", lang === "zh" ? el.dataset.zhAria : el.dataset.enAria);
    }
    button.textContent = lang === "zh" ? "EN" : "中文";
    const label = lang === "zh" ? "Switch to English" : "切换到中文";
    button.title = label;
    button.setAttribute("aria-label", label);
  }
  button.addEventListener("click", () => {
    lang = lang === "zh" ? "en" : "zh";
    localStorage.setItem(KEY, lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
    apply();
  });
  apply();
})();
"""


def write_landing(out: Path, metas: list[dict]) -> None:
    guide_payload = visa_guide_data()
    guide_updates = visa_guide_updates(guide_payload)
    guide_dates = [guide_update_date(g) for g in guide_payload.get("guides", []) if isinstance(g, dict)]
    latest_update = max((d for d in guide_dates if d), default="") or str(guide_payload.get("updated", ""))
    guide_count = len(guide_payload.get("guides", []))
    cards = []
    for m in metas:
        if not m.get("public", False):
            continue
        update = guide_updates.get(m["id"], "")
        update_line = (
            f'<span class="u" data-zh="指南更新：{html.escape(update)}" '
            f'data-en="Guide updated: {html.escape(update)}">指南更新：{html.escape(update)}</span>'
            if update else ""
        )
        cards.append(
            '<a class="card" href="./{id}/"'
            '{updated_attr}>'
            '<span class="t" data-zh="{title_zh}" data-en="{title}">{title_zh}</span>'
            '<span class="n">{native}</span>'
            '<span class="d">{desc}</span>'
            "{update_line}"
            "</a>".format(
                id=html.escape(m["id"]),
                updated_attr=f' data-updated="{html.escape(update)}"' if update else "",
                title=html.escape(m.get("title", m["id"]), quote=True),
                title_zh=html.escape(m.get("title_zh") or m.get("native") or m.get("title", m["id"]), quote=True),
                native=html.escape(m.get("native", "")),
                desc=html.escape(m.get("description", "")),
                update_line=update_line,
            )
        )
    world_card = (
        '<a class="card world" href="./world/">'
        '<span class="t" data-zh="世界总图" data-en="World overview">世界总图</span>'
        '<span class="n" data-zh="175 个国家 · 20 个区域" data-en="175 countries · 20 regions">175 个国家 · 20 个区域</span>'
        '<span class="d" data-zh="175 个国家、20 个区域，一张地图——点击进入各区域可视化。" '
        'data-en="175 countries, 20 regions, one map — click through to each visualizer.">'
        '175 个国家、20 个区域，一张地图——点击进入各区域可视化。</span></a>'
    )
    visa_card = (
        '<a class="card visa" href="./visa/">'
        '<span class="t" data-zh="签证申请指南" data-en="Visa guides">签证申请指南</span>'
        f'<span class="n" data-zh="{guide_count} 个指南" data-en="{guide_count} guides">{guide_count} 个指南</span>'
        '<span class="d" data-zh="按签证地区整理的官方入口、适用条件、常见类别、办理步骤、材料清单与 FAQ：美国、加拿大、英国、欧盟申根、澳大利亚、新西兰、日本、韩国、香港、新加坡、马来西亚、泰国、阿联酋、印度尼西亚、越南、菲律宾、土耳其、柬埔寨、斯里兰卡、马尔代夫、尼泊尔、老挝，另含中国护照与出入境证件指南。" '
        'data-en="Official portals, eligibility, common categories, steps, checklists and FAQs by visa region — United States, Canada, UK, EU Schengen, Australia, New Zealand, Japan, South Korea, Hong Kong, Singapore, Malaysia, Thailand, UAE, Indonesia, Vietnam, Philippines, Turkey, Cambodia, Sri Lanka, Maldives, Nepal, Laos, plus a Chinese passport and exit-entry documents guide.">'
        '按签证地区整理的官方入口、适用条件、常见类别、办理步骤、材料清单与 FAQ：美国、加拿大、英国、欧盟申根、澳大利亚、新西兰、日本、韩国、香港、新加坡、马来西亚、泰国、阿联酋、印度尼西亚、越南、菲律宾、土耳其、柬埔寨、斯里兰卡、马尔代夫、尼泊尔、老挝，另含中国护照与出入境证件指南。</span>'
        + (
            f'<span class="u" data-zh="最近更新：{html.escape(latest_update)}" '
            f'data-en="Last updated: {html.escape(latest_update)}">最近更新：{html.escape(latest_update)}</span>'
            if latest_update else ""
        )
        + '</a>'
    )
    app_card = (
        '<a class="card app" href="./yqbao/">'
        '<span class="t" data-zh="易签宝 · 签证辅助工具" data-en="Yiqianbao · Visa assistant">易签宝 · 签证辅助工具</span>'
        '<span class="n" data-zh="可安装 PWA · 本地优先" data-en="Installable PWA · local-first">可安装 PWA · 本地优先</span>'
        f'<span class="d" data-zh="移动端优先的签证助手：搜索 {guide_count} 个目的地指南、勾选材料清单、倒推办理时间线、查看规划路径并收藏到“我的申请”；所有记录只保存在本机浏览器。" '
        f'data-en="Mobile-first visa assistant: search {guide_count} destination guides, tick document checklists, plan timelines, explore pathways and keep applications in My apps — all records stay in your browser.">'
        f'移动端优先的签证助手：搜索 {guide_count} 个目的地指南、勾选材料清单、倒推办理时间线、查看规划路径并收藏到“我的申请”；所有记录只保存在本机浏览器。</span></a>'
    )
    doc = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TheWorldIsFlatAgain</title>
<link rel="icon" type="image/png" href="./yqbao/icons/icon-192.png">
<style>{LANDING_CSS}</style>
</head>
<body>
<header class="topbar">
  <a class="brand" href="./"><span aria-hidden="true">★</span> TheWorldIsFlatAgain</a>
  <nav class="topnav" aria-label="Site links">
    <a href="./world/" data-zh="世界总图" data-en="World overview">世界总图</a>
    <a href="./visa/" data-zh="签证指南" data-en="Visa guides">签证指南</a>
    <a href="./visa/plan.html" data-zh="规划自测" data-en="Planning check">规划自测</a>
    <a href="./yqbao/" data-zh="易签宝" data-en="Yiqianbao">易签宝</a>
    <form class="topsearch" action="./visa/" method="get" role="search">
      <input type="search" name="q" autocomplete="off" spellcheck="false"
             placeholder="搜索签证指南" aria-label="搜索签证指南"
             data-zh-placeholder="搜索签证指南" data-en-placeholder="Search visa guides"
             data-zh-aria="搜索签证指南" data-en-aria="Search visa guides">
      <button type="submit" data-zh="搜索" data-en="Search">搜索</button>
    </form>
    <button id="lang" class="lang" type="button" aria-label="Switch to English">EN</button>
  </nav>
</header>
<main>
<h1>TheWorldIsFlatAgain</h1>
<p class="slogan">Linking The People All of The World Together Again!</p>
<p class="lede" data-zh="《文明》风格的现实世界可视化，数据来自公开来源。每个链接都是自包含的静态站点：六边形地形、真实城市、资源、镜头与顾问，所有数字都可在应用内年鉴中追溯来源。" data-en="Civilization-style visualizers of the real world, drawn from public data. Each link is a self-contained static site: hex terrain, real cities, resources, lenses and advisors, with every number attributed in the in-app Almanac.">《文明》风格的现实世界可视化，数据来自公开来源。每个链接都是自包含的静态站点：六边形地形、真实城市、资源、镜头与顾问，所有数字都可在应用内年鉴中追溯来源。</p>
<div class="grid">
{app_card}{world_card}{visa_card}{''.join(cards)}
</div>
<p class="quick-tags" aria-label="Visa quick filters"
   data-zh-aria="签证快速筛选" data-en-aria="Visa quick filters">
<span data-zh="签证快速筛选：" data-en="Visa quick filters:">签证快速筛选：</span>
<a href="./visa/?tag=visit" data-zh="旅游访问" data-en="Visit">旅游访问</a>
<a href="./visa/?tag=study" data-zh="留学" data-en="Study">留学</a>
<a href="./visa/?tag=work" data-zh="工作" data-en="Work">工作</a>
<a href="./visa/?tag=family" data-zh="家庭团聚" data-en="Family">家庭团聚</a>
<a href="./visa/?tag=skilled" data-zh="技术移民" data-en="Skilled migration">技术移民</a>
<a href="./visa/?tag=documents" data-zh="出境证件" data-en="Exit documents">出境证件</a>
</p>
<p class="compliance"><span data-zh="中国合规视图：" data-en="China compliance view:">中国合规视图：</span>
<a href="./china/official/" data-zh="官方天地图底图" data-en="official Tianditu basemap">官方天地图底图</a><span data-zh="（无自定义边界）。六边形地图仍为原型。" data-en=" (no custom boundaries). The hex map remains a prototype.">（无自定义边界）。六边形地图仍为原型。</span></p>
<footer>
<p><span data-zh="代码：MIT。数据保留各发布者许可——见" data-en="Code: MIT. Data keeps each publisher's licence — see">代码：MIT。数据保留各发布者许可——见</span>
<a href="https://github.com/X-Singularity/TheWorldIsFlatAgain/blob/main/NOTICE.md">NOTICE.md</a>。<span data-zh="基于" data-en="Built on">基于</span> <a href="https://karpathy.ai/usaciv/">usaciv</a> <span data-zh="构建，作者 Andrej Karpathy。" data-en="by Andrej Karpathy.">构建，作者 Andrej Karpathy。</span></p>
<p data-zh="中国地图仍为原型；数据与地图审核说明见 NOTICE.md。" data-en="The China map is a prototype; see NOTICE.md for its data and map-review caveats.">中国地图仍为原型；数据与地图审核说明见 NOTICE.md。</p>
</footer>
</main>
<script>{LANDING_JS}</script>
</body>
</html>
"""
    (out / "index.html").write_text(doc, encoding="utf-8")
    (out / ".nojekyll").write_text("", encoding="utf-8")


def cmd_build(names: list[str], out: Path = DEFAULT_OUT) -> None:
    out = Path(out).resolve()
    # A named region is often a preview; the landing page is written below.
    metas = all_meta()
    if names:
        unknown = [n for n in names if n not in metas]
        if unknown:
            sys.exit(f"unknown region: {', '.join(unknown)}  (known: {', '.join(metas)})")
        chosen = [metas[n] for n in names]
    else:
        chosen = [m for m in metas.values() if m.get("public", False)]
    out.mkdir(parents=True, exist_ok=True)
    for meta in chosen:
        dest = assemble(meta, out)
        size = sum(f.stat().st_size for f in dest.rglob("*") if f.is_file())
        flag = "" if meta.get("public", False) else "  (non-public, robots-disallowed)"
        print(f"[site] {meta['id']:8} {size / 1e6:6.1f} MB → {label(dest)}{flag}")
    if WORLD.exists():
        dest = assemble_world(out)
        size = sum(f.stat().st_size for f in dest.rglob("*") if f.is_file())
        print(f"[site] {'world':8} {size / 1e6:6.1f} MB → {label(dest)}")
    if VISA.exists():
        dest = assemble_visa(out)
        size = sum(f.stat().st_size for f in dest.rglob("*") if f.is_file())
        print(f"[site] {'visa':8} {size / 1e6:6.1f} MB → {label(dest)}")
    if YQBAO.exists():
        dest = assemble_yqbao(out)
        size = sum(f.stat().st_size for f in dest.rglob("*") if f.is_file())
        print(f"[site] {'yqbao':8} {size / 1e6:6.1f} MB → {label(dest)}")
    # The landing page always lists every public region, even when a named (possibly
    # non-public) region is being previewed.
    write_landing(out, [m for m in metas.values() if m.get("public", False)])
    print(f"[site] landing page → {label(out / 'index.html')}")


def serve_dir(directory: Path, port: int = 8765) -> None:
    directory = Path(directory).resolve()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as srv:
        print(f"serving {label(directory)} at http://127.0.0.1:{port}")
        srv.serve_forever()


def cmd_site(argv: list[str], out: Path | None = None, port: int = 8765) -> None:
    out = out or DEFAULT_OUT
    if not argv or argv[0] == "build":
        cmd_build(argv[1:] if argv else [], out)
    elif argv[0] == "serve":
        cmd_build(argv[1:] if len(argv) > 1 else [], out)
        serve_dir(out, port)
    else:
        sys.exit("site: expected build or serve")

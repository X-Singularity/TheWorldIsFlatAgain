# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**The world as a strategy game, built from real data.**

[![Pages](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/pages.yml/badge.svg)](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/pages.yml)
[![Live check](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/live-check.yml/badge.svg)](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/live-check.yml)
[![Release](https://img.shields.io/github/v/release/X-Singularity/TheWorldIsFlatAgain?label=release)](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest)

**Languages:** [简体中文](../../README.md) · **English** · [日本語](README.ja.md) · [Français](README.fr.md)

![The United States drawn as a hex strategy map, with city banners, state names and terrain](../../docs/images/hero.jpg)

A family of static visualizers (not games) that draw real countries and regions like a
turn-based 4X map: painted hex terrain from elevation and land cover, cities with yield
banners, resources, infrastructure, lenses, a City View and a council of Advisors. Every
number traces back to a public source in the in-app **Almanac**.

One shared browser engine, one Python pipeline per region. The browser is plain ES modules
and Canvas 2D — no framework, no npm, no build step. The data is built by Python pipelines
that download from public sources and cache what they fetch. The current build covers 175
countries across 19 deployed regional sites (plus the paused Taiwan/Hong Kong/Macao
category), and the `/world/` overview index.

**Live:** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — deployed from `main` by the
included GitHub Pages workflow.

**Latest release:** [releases and artifacts](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest)
— v0.5.x: visa-region layout (19 deployed sites plus paused Taiwan/Hong Kong/Macao),
a Winkel Tripel world overview, 20 bilingual visa application guides (with the US VisitTheUSA PDF), a local-only
study/migration planning self-check, the translated region-neutral Almanac and the
project slogan. Releases attach
`theworldisflatagain-site.zip` (the assembled site, without the large PDF),
`theworldisflatagain-source.zip` (source code), and `VisitTheUSA.pdf` separately; place the PDF under
`visa/files/` in the extracted site to open the US guide link offline.

**World overview:** [open the map](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) —
175 countries and the visa-region visualizers on one Winkel Tripel map. Scroll or pinch to zoom,
drag to pan, search a country or region, and click through to its site. Source: [`world/`](../../world/);
rebuild with `uv run python tools/build_world.py`.

**Visa guides:** [open the guides](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) —
official portals, eligibility, common visa categories, application steps, backwards application timelines (with local `.ics` calendar export), purpose/audience quick filters, 2–3 destination side-by-side comparison (`?compare=ca,uk`, copy/print), in-page contents and cross-guide search, tickable/printable/exportable document checklists (txt/Markdown/HTML) with shared local JSON backup/restore,
fee/processing notes, after-arrival notes and FAQs by visa region for mainland Chinese residents (MVP: United
States, Canada, United Kingdom, EU Schengen, Australia, New Zealand, Japan, South Korea, Hong Kong, Singapore, Malaysia, Thailand, UAE, Indonesia, Vietnam, Philippines, Turkey, Cambodia, Sri Lanka, Maldives, Nepal, Laos, plus a Chinese passport and exit-entry documents guide); the US, Canada, UK, EU Schengen, Australia, New Zealand, Japan and South Korea guides also include structured **Deep service** strategy/evidence sections. The US guide also bundles a `VisitTheUSA.pdf` under **Further reading**; see [`visa/files/`](../../visa/files/). A local [profile card & form reference](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/form.html) helps organise passport/contact/work/trip details, generate fill-in references for 8 developed destinations and run consistency checks without uploading anything; a local [document scanner](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/scan.html) rotates, trims, compresses and merges photos into a multi-page PDF or JPEGs; a local [interview & submission Q&A prep](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/interview.html) filters common questions by destination/purpose and stores answer notes in the browser; local [itinerary, cover letter and employment/leave templates](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/letters.html) prefill from the local profile and support editing, export and print; a local [visa preparation center](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/prepare.html) summarises profile, checklist, timeline, interview and letter progress with next-step suggestions; a local [application status & appointment tracker](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/status.html) records stages, appointment/submission/deadline/decision dates and exports `.ics` events. Source: [`visa/`](../../visa/).

**Regional universities:** every regional map's top bar has a **Universities** entry that opens an Almanac page listing the universities located in that region that rank in the QS World University Rankings 2027 global top 100, with global rank, city and official QS links. Snapshot and rebuild script: [`universities/`](../../universities/).

**Planning self-check:** [open the self-check](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) —
a local-only information screen (including post-study work and long-term residence routes) for study, work, skilled-migration and family
pathways in Canada, Australia, the UK, EU Schengen, New Zealand, Japan, South Korea, the United States, Hong Kong and Singapore, using age, education, language,
experience and budget. Results point to official pages and are not eligibility
or legal advice; answers stay in the browser. Results can be copied or exported
locally as txt/Markdown/HTML and printed as a summary.

> **China is deployed as a prototype.** Its generated map data is committed and served, but it
> embeds prefecture geometry from Aliyun DataV (licensed for local prototypes only) and has not
> gone through map review (审图号); its boundaries are not the official depiction. Treat it as a
> technical demo, not an official map. See [`NOTICE.md`](../../NOTICE.md). The compliance-oriented
> view at `/china/official/` shows only the official 天地图 basemap (no custom boundaries) and
> needs a browser key in the `TIANDITU_KEY` secret.

## Regions

| id | Region | Status | Site |
|---|---|---|---|
| `us` | United States | public | built from `pipeline/` → `web/` |
| `ca` | Canada | public | `regions/ca/` |
| `uk` | United Kingdom | public | `regions/uk/` |
| `eu` | Schengen Area (EU Schengen visa) | public | `regions/eu/` |
| `eur` | Other Europe (non-Schengen) | public | `regions/eur/` |
| `au` | Australia | public | `regions/au/` |
| `nz` | New Zealand | public | `regions/nz/` |
| `pac` | Pacific Islands | public | `regions/pac/` |
| `jp` | Japan | public | `regions/jp/` |
| `kr` | South Korea | public | `regions/kr/` |
| `hkmotw` | Taiwan, Hong Kong & Macao (paused) | paused | — |
| `china` | China | public (prototype) | `regions/china/` |
| `lac` | Latin America & the Caribbean (incl. Falkland Islands) | public | `regions/lac/` |
| `me` | Middle East & Caucasus | public | `regions/me/` |
| `afr` | Africa (54 countries, 774 regions) | public | `regions/afr/` |
| `sas` | South Asia (8 countries, 142 regions) | public | `regions/sas/` |
| `sea` | Southeast Asia (11 countries, ASEAN plus Timor-Leste) | public | `regions/sea/` |
| `cas` | Central Asia (5 countries, 47 regions) | public | `regions/cas/` |
| `rus` | Russia, Belarus & Ukraine | public | `regions/rus/` |
| `mng` | Mongolia (22 regions) | public | `regions/mng/` |

## Screenshots

| United Kingdom (EN) | EU Schengen (ZH) |
|---|---|
| ![The United Kingdom as a hex map](../../docs/images/screens/uk.jpg) | ![The Schengen Area as a hex map](../../docs/images/screens/eu.jpg) |

| Visa guides (ZH) | Planning self-check (ZH) |
|---|---|
| ![Visa guides page](../../docs/images/screens/visa.jpg) | ![Planning self-check page](../../docs/images/screens/plan.jpg) |

| World overview (ZH) | Japan (ZH) |
|---|---|
| ![World overview of the regional maps](../../docs/images/screens/world.jpg) | ![Japan as a hex map](../../docs/images/screens/jp.jpg) |

| Australia (ZH) | Canada (ZH) |
|---|---|
| ![Australia as a hex map](../../docs/images/screens/au.jpg) | ![Canada as a hex map](../../docs/images/screens/ca.jpg) |

| Africa (EN) | China (prototype, ZH) |
|---|---|
| ![Africa as a hex map](../../docs/images/screens/afr.jpg) | ![China as a hex map](../../docs/images/screens/china.jpg) |

| Middle East & Caucasus (ZH) | Latin America + Falklands (ZH) |
|---|---|
| ![Middle East and Caucasus as a hex map](../../docs/images/screens/me.jpg) | ![Latin America and the Falkland Islands as a hex map](../../docs/images/screens/lac.jpg) |

| Mongolia (ZH) | New Zealand (ZH) |
|---|---|
| ![Mongolia as a hex map](../../docs/images/screens/mng.jpg) | ![New Zealand as a hex map](../../docs/images/screens/nz.jpg) |

## Bilingual names

The regional sites carry both Chinese and English names. The `EN` toggle (or `?lang=en`)
switches region, city and lens names, the top-bar region name, K/M/B/T number units and the
Almanac's nation/source notes. `?lang=zh` keeps the Chinese names and 万/亿/万亿 units; the
long terrain/cover rule tables stay in English in both languages.

## Quick start

You need [uv](https://docs.astral.sh/uv/); it fetches a suitable Python (3.11+) for you.

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# The US site (the committed data is all you need):
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# One landing page per public region, plus /world/ and /china/official/:
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` and every assembled `_site/<region>/` are self-contained static sites: upload them to
any static host, or let the included GitHub Pages workflow do it on every push to `main`.

## Commands

```bash
# US pipeline (standard library only)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # data-quality gate; exits 1 on FAIL
uv run python -m pipeline serve                 # serve web/

# Regional pipelines (need pandas/numpy/shapely/h3/pypinyin)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# Sites
uv run python -m pipeline site build            # all public regions → _site/
uv run python -m pipeline site build uk china   # named regions, for local preview
uv run python -m pipeline site serve --port 8765

# World overview data and the release zip
uv run python tools/build_world.py
uv run python -m pipeline package
```

Assembling rewrites each page's canonical / `og:url` / `og:image` from `SITE_BASE_URL`
(default: this repository's Pages address). Set it if you publish a fork:

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## Layout

```
pipeline/            shared engine + the US pipeline
  core/              cached downloads, projection, hex grid, atomic JSON, source base
  sources/           one module per US data source (fetch → interim)
  build/             builders that put US data on the hex grid → web/data
  check.py           validates web/data against docs/DATA_CONTRACTS.md
  region.py          dispatcher for regions/*/ scripts
  site.py            assembles the shared engine + each region into _site/
web/                 the US site: the upstream usaciv engine + US data
engine/              the shared browser engine for the regional sites (no data)
regions/<id>/        one region: build/fetch scripts, web/data, web/overrides, README
world/               standalone world overview page + committed Winkel Tripel SVG data
visa/                visa guides + planning self-check + guides/plan JSON + VisitTheUSA PDF
docs/                DATA_CONTRACTS.md, china-compliance.md, region notes
tests/               standard-library unittest suite
tools/               import/build/fetch helpers (world, admin-1, packaging; not runtime)
.github/workflows/   GitHub Pages build + deploy
```

The regional sites are assembled from one shared `engine/`: each region contributes only its
generated `web/data/` and the files that differ from the engine (`web/overrides/`, such as
`index.html`, `js/i18n.js` and `js/format.js`). That keeps one copy of the JavaScript in the
repository instead of one per region.

The flow is always **source → interim → builder → web/data**. Sources know nothing about
hexes or the UI; builders put their output on a shared Albers equal-area hex grid; `check`
is the gate. The browser side has a small app API that City View, Advisors and map layers
are built on — the same API regional overrides use. See
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md).

## Rebuilding data

Raw downloads live in the shared `data/raw/` cache (not committed). The US pipeline and the
regional pipelines use the same cache and the same `sources → build` idea, though the
regional scripts are standalone for now (see [`regions/README.md`](../../regions/README.md)).

```bash
uv run python -m pipeline all                                  # US, ~500 MB of downloads
uv run --group regions python -m pipeline region all uk        # UK
uv run python regions/_locale/apply_names.py                   # fill zh/en names
uv run python tools/build_world.py                             # world overview data
uv run python tools/fetch_admin1_10m.py                        # shared admin-1 source
```

The generated JSON is committed for every public region (and for `world/`), so a fresh clone
can serve and deploy without downloading anything.

## Licensing

- **Code:** MIT. See [`LICENSE`](../../LICENSE); upstream notices and the usaciv licence are in
  [`NOTICE.md`](../../NOTICE.md) and the [`LICENSES/`](../../LICENSES/README.md) index.
- **Data:** each publisher's licence. Many require attribution; some compilations are
  CC BY-SA. The full table is in [`NOTICE.md`](../../NOTICE.md).
- **China:** deployed as a prototype; no map review, and DataV-derived geometry is included at
  the maintainer's risk. See [`NOTICE.md`](../../NOTICE.md).

## Contributing

See [`CONTRIBUTING.md`](../../CONTRIBUTING.md) for setup, data rules and pull-request expectations,
and [`regions/README.md`](../../regions/README.md) for the region contract. Before opening a PR:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

China changes must be reviewed against [`NOTICE.md`](../../NOTICE.md) before deployment.

## Changelog

See [`CHANGELOG.md`](../../CHANGELOG.md) for v0.5.x (visa-region layout, Winkel Tripel
world overview, bilingual visa guides, the planning self-check, the translated
region-neutral Almanac and the project slogan) and earlier milestones. Release artifacts are on the
[releases page](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases).

## Credits

Built on [**usaciv**](https://karpathy.ai/usaciv/) by Andrej Karpathy (MIT). The regional
pipelines grew out of a local `chinaciv` prototype by XSingularity. Data credits are listed
per source in [`NOTICE.md`](../../NOTICE.md) and in each site's Almanac.

## ⭐ Star History

<a href="https://www.star-history.com/?repos=X-Singularity%2FTheWorldIsFlatAgain&type=date&legend=top-left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=X-Singularity/TheWorldIsFlatAgain&type=date&theme=dark&legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=X-Singularity/TheWorldIsFlatAgain&type=date&legend=top-left" />
    <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=X-Singularity/TheWorldIsFlatAgain&type=date&legend=top-left" />
  </picture>
</a>


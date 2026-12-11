# Contributing

**Languages:** [简体中文](docs/i18n/CONTRIBUTING.zh-Hans.md) · [繁體中文](docs/i18n/CONTRIBUTING.zh-Hant.md) · [日本語](docs/i18n/CONTRIBUTING.ja.md) · [한국어](docs/i18n/CONTRIBUTING.ko.md) · [Français](docs/i18n/CONTRIBUTING.fr.md) · [Deutsch](docs/i18n/CONTRIBUTING.de.md) · [Español](docs/i18n/CONTRIBUTING.es.md) · [Português](docs/i18n/CONTRIBUTING.pt.md) · [العربية](docs/i18n/CONTRIBUTING.ar.md) · [हिन्दी](docs/i18n/CONTRIBUTING.hi.md) · [all translations](docs/i18n/README.md)

Thanks for helping. TheWorldIsFlatAgain is a family of static visualizers built from public
data: the browser is plain ES modules and Canvas 2D, the pipelines are Python. There is no
npm and no browser build step. By participating you agree to the
[Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

You need [uv](https://docs.astral.sh/uv/); it fetches a suitable Python (3.11+).

```bash
uv sync                                  # engine + US pipeline: standard library only
uv run --group regions …                 # regional pipelines (pandas, numpy, shapely, h3, pypinyin, rasterio)
uv run --group regions --group landcover …   # optional land-cover fetch/resample
```

## Run and test

```bash
uv run python -m unittest discover -s tests   # 180+ tests, standard library
uv run python -m pipeline check               # US data-quality gate (exits 1 on FAIL)
uv run python -m pipeline serve               # the US site
uv run python -m pipeline site build          # every public region → _site/
uv run python -m pipeline site serve          # the landing page + all public regions
```

## Data rules

- `data/raw/` is one shared download cache for every region. **Never commit it.** To reuse an
  existing cache without downloading again, symlink it: `ln -s /path/to/raw data/raw`.
- Public regions commit their generated `regions/<id>/web/data/*.json`.
- **China is deployed as a prototype.** Its generated data is committed. Before changing it or
  its deployment, read [`NOTICE.md`](NOTICE.md): it embeds DataV-derived geometry and has not been
  map-reviewed.
- Keep each source's attribution in the site's `NOTICE.md` and the in-app Almanac. CC BY
  material needs attribution; CC BY-SA compilations stay share-alike. Code is MIT; data is not.
- Builds should be deterministic: running a builder twice on the same cache must give identical
  files. Avoid unordered set/dict iteration that changes output.
- After rebuilding a region, re-apply the Simplified-Chinese region and city names:
  `uv run python regions/_locale/apply_zh.py` and
  `uv run python regions/_locale/apply_city_zh.py`.

## Adding a region

See [`regions/README.md`](regions/README.md) for the contract. In short: create `regions/<id>/`
with a standalone `build_<id>.py`, a `region.json` (`site_title` and `default_lang` drive the
page title and UI language), generated data under `web/data/`, and the files that differ from
the shared engine under `web/overrides/`. Then:

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # local preview, no deploy
uv run python -m unittest discover -s tests
```

## Commit messages

Use an imperative subject of at most 72 characters, then a blank line, then a body
wrapped at 72 columns. Keep trailers such as `Co-Authored-By:` on their own line at the
end.

Enable the formatter once per clone:

```bash
uv run python tools/setup_git.py
```

The `commit-msg` hook rewrites the body to 72 columns and aborts if the subject is too
long. It never rewrites existing history.

## Pull requests

- One concern per PR; a new region can be one PR.
- Run the tests and `site build`, and include a screenshot for visible changes.
- Do not change the default `SITE_BASE_URL`; forks override it at assembly time.
- Call out data-source or licence changes explicitly.

By contributing code you agree to license it under the MIT licence; data contributions must
keep their publisher's licence.

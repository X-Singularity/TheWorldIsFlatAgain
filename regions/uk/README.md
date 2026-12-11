# United Kingdom

The United Kingdom as a 4X map: terrain, cities, resources and lenses from public data.

## Build

```bash
uv run --group regions python -m pipeline region build uk
```

The builder is `build_uk.py`. It reads the shared `data/raw/` cache and writes
`regions/uk/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch uk
```

Downloader: `fetch_uk.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover uk
```

Fetcher: `fetch_landcover_eu.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

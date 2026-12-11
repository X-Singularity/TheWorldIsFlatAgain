# Australia & New Zealand

Australia and New Zealand as a 4X map: terrain, cities, resources and lenses.

## Build

```bash
uv run --group regions python -m pipeline region build anz
```

The builder is `build_anz.py`. It reads the shared `data/raw/` cache and writes
`regions/anz/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch anz
```

Downloader: `fetch_anz.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover anz
```

Fetcher: `fetch_landcover_anz.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

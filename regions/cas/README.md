# Central Asia

Central Asia (5 countries, 47 first-level regions) as a 4X map: terrain, cities, resources and lenses.

## Build

```bash
uv run --group regions python -m pipeline region build cas
```

The builder is `build_cas.py`. It reads the shared `data/raw/` cache and writes
`regions/cas/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch cas
```

Downloader: `fetch_cas.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover cas
```

Fetcher: `fetch_landcover_cas.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

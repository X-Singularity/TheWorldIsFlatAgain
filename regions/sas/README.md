# South Asia

South Asia (8 countries, 142 first-level regions) as a 4X map: terrain, cities, resources and lenses.

## Build

```bash
uv run --group regions python -m pipeline region build sas
```

The builder is `build_sas.py`. It reads the shared `data/raw/` cache and writes
`regions/sas/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch sas
```

Downloader: `fetch_sas.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover sas
```

Fetcher: `fetch_landcover_sas.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

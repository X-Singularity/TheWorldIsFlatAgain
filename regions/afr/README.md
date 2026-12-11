# Africa

Africa (54 countries, 774 first-level regions) as a 4X map: terrain, cities, resources and lenses.

## Build

```bash
uv run --group regions python -m pipeline region build afr
```

The builder is `build_afr.py`. It reads the shared `data/raw/` cache and writes
`regions/afr/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch afr
```

Downloader: `fetch_afr.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover afr
```

Fetcher: `fetch_landcover_afr.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

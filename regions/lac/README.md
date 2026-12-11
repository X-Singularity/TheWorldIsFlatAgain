# Latin America & the Caribbean

Latin America and the Caribbean (33 countries, Mexico and Cuba to Brazil and Argentina) as a 4X map.

## Build

```bash
uv run --group regions python -m pipeline region build lac
```

The builder is `build_lac.py`. It reads the shared `data/raw/` cache and writes
`regions/lac/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch lac
```

Downloader: `fetch_lac.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover lac
```

Fetcher: `fetch_landcover_lac.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

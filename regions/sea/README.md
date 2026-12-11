# Southeast Asia

Southeast Asia (11 countries, ASEAN ten plus Timor-Leste) as a 4X map.

## Build

```bash
uv run --group regions python -m pipeline region build sea
```

The builder is `build_sea.py`. It reads the shared `data/raw/` cache and writes
`regions/sea/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch sea
```

Downloader: `fetch_sea.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover sea
```

Fetcher: `fetch_landcover_sea.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

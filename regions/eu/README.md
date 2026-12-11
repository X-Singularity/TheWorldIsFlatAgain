# Europe

Europe (EU27, EFTA, UK, Western Balkans, Moldova/Ukraine/Belarus) as a 4X map.

## Build

```bash
uv run --group regions python -m pipeline region build eu
```

The builder is `build_eu.py`. It reads the shared `data/raw/` cache and writes
`regions/eu/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch eu
```

Downloader: `fetch_eu.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover eu
```

Fetcher: `fetch_landcover_eu.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

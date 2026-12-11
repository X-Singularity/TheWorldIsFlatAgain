# Middle East

The Middle East (17 countries, Egypt and Turkey to Iran and Yemen) as a 4X map.

## Build

```bash
uv run --group regions python -m pipeline region build me
```

The builder is `build_me.py`. It reads the shared `data/raw/` cache and writes
`regions/me/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch me
```

Downloader: `fetch_me.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover me
```

Fetcher: `fetch_landcover_me.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

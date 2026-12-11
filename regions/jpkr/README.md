# Japan & Korea

Japan and Korea as a 4X map: terrain, cities, resources and lenses from public data.

## Build

```bash
uv run --group regions python -m pipeline region build jpkr
```

The builder is `build_jpkr.py`. It reads the shared `data/raw/` cache and writes
`regions/jpkr/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch jpkr
```

Downloader: `fetch_jpkr.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover jpkr
```

Fetcher: `fetch_landcover_jpkr.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

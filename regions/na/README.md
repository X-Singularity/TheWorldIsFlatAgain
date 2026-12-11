# North America

North America (United States, Canada, Mexico) as a 4X map.

## Build

```bash
uv run --group regions python -m pipeline region build na
```

The builder is `build_na.py`. It reads the shared `data/raw/` cache and writes
`regions/na/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch na
```

Downloader: `fetch_na.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover na
```

Fetcher: `fetch_landcover_na.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

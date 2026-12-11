# Russia, Belarus & Ukraine

Russia, Belarus and Ukraine (117 first-level regions, Kaliningrad to Chukotka) as a 4X map.

## Build

```bash
uv run --group regions python -m pipeline region build rus
```

The builder is `build_rus.py`. It reads the shared `data/raw/` cache and writes
`regions/rus/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch rus
```

Downloader: `fetch_rus.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover rus
```

Fetcher: `fetch_landcover_rus.py`.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

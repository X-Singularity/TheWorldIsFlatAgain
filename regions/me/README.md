# Middle East & Caucasus

The Middle East and Caucasus as a 4X map, including Armenia, Azerbaijan, Georgia and Northern Cyprus.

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

## Bilingual names

After a rebuild, re-apply the bilingual region and city names:

```bash
uv run python regions/_locale/apply_names.py
```

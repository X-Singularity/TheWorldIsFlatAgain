# Australia, New Zealand & the Pacific

Australia, New Zealand and the Pacific island countries as a 4X map.

## Build

```bash
uv run --group regions python -m pipeline region build anz
```

The builder is `build_anz.py`. It reads the shared `data/raw/` cache and writes
`regions/anz/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch anz
```

Downloader: `fetch_anz.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover anz
```

Fetcher: `fetch_landcover_anz.py`.

## Bilingual names

After a rebuild, re-apply the bilingual region and city names:

```bash
uv run python regions/_locale/apply_names.py
```

# China

A local-only prototype: provinces, prefectures, terrain and population lenses. Not deployed.

## Build

```bash
uv run --group regions python -m pipeline region build china
```

The builder is `build_china.py`. It reads the shared `data/raw/` cache and writes
`regions/china/web/data/*.json`, which is committed for public regions.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover china
```

Fetcher: `fetch_landcover.py`.

## Scope

**Local-only.** The generated data is not committed and the site is not deployed:
it embeds DataV-derived geometry licensed for local prototypes and the map has not
gone through standard-map review (审图号). See the repository `NOTICE.md`.

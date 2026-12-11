# China

A deployed prototype: provinces, prefectures, terrain and population lenses. See NOTICE.md for data and map-review caveats.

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

**Deployed as a prototype.** The generated data is committed and the site is deployed.
It embeds DataV-derived geometry licensed for local prototypes and has not gone through
standard-map review (审图号); its boundaries are not the official depiction. See the
repository `NOTICE.md` before changing the data or deployment.

## Chinese names

After a rebuild, re-apply the Simplified-Chinese region and city names:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

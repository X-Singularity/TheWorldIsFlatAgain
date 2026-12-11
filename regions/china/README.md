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

## Compliance switch

The visible prototype banner is `#map-notice` in `engine/index.html`; the
`compliance` block in `region.json` switches it to an approved review notice.
It is deliberately off for the prototype. Setting `enabled` to `true` makes the
site build fail unless `review_number` and `attribution` are filled in. Do not
enable it until the DataV geometry has been replaced and review is complete.
Required inputs and the full checklist: [`docs/china-compliance.md`](../../docs/china-compliance.md).

## Bilingual names

After a rebuild, re-apply the bilingual region and city names:

```bash
uv run python regions/_locale/apply_names.py
```

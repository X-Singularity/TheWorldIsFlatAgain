# Mongolia

Mongolia (22 first-level regions) as a 4X map: terrain, cities, resources and lenses from public data.

## Scope

21 aimags plus Ulaanbaatar. Country population and GDP are Natural Earth 2019
estimates, allocated to aimags with the WorldPop 1 km raster (Kontur H3 is the
outlier baseline). Cities are GeoNames; power plants are WRI GPPD and airports
are OurAirports. Terrain is ETOPO1 and land cover is ESA CCI 2020. See the
in-app Almanac and `NOTICE.md` for the full provenance.

## Build

```bash
uv run --group regions python -m pipeline region build mng
```

The builder is `build_mng.py`. It reads the shared `data/raw/` cache and writes
`regions/mng/web/data/*.json`, which is committed for public regions.

## Fetch

```bash
uv run --group regions python -m pipeline region fetch mng
```

Downloader: `fetch_mng.py`.

Land cover (optional, slow):

```bash
uv run --group regions --group landcover python -m pipeline region landcover mng
```

Fetcher: `fetch_landcover_mng.py`.

## Bilingual names

After a rebuild, re-apply the bilingual region and city names:

```bash
uv run python regions/_locale/apply_names.py
```

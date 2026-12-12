# Japan & the Koreas

Japan, South Korea and North Korea as a 4X map: terrain, cities, resources and lenses
from public data. The committed build has 75 first-level regions: 47 Japanese
prefectures, 17 South Korean regions and 11 North Korean provinces/municipalities.

North Korea's population and nominal GDP are external estimates (no official
World Bank/IMF series); both are labelled as estimates in the in-app sources.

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

## Bilingual names

After a rebuild, re-apply the bilingual region and city names:

```bash
uv run python regions/_locale/apply_names.py
```

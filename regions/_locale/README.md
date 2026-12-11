# Chinese names

`zh.json` holds the Simplified-Chinese names for every first-level region of the regional maps,
in the same order as each region's `web/data/states.json`. `cities_zh.json` maps GeoNames city
ids to Chinese names and is applied to every region's `web/data/cities.json`.

Region names were generated from English Wikipedia articles and Wikidata `zh-hans` / `zh` labels
(CC BY-SA), simplified with `zhconv`, with ambiguous cases fixed by hand. City names come from
Wikidata `P1566` lookups, country-validated Wikipedia searches and an exact-settlement pass,
plus a manual list; coverage is about 99% of cities, and the rest keep their local name.

## After rebuilding a region

The builders write the local names again, so re-apply both mappings in this order:

```bash
uv run python regions/_locale/apply_zh.py
uv run python regions/_locale/apply_city_zh.py
```

`cas` is included; regions without data are skipped.

Attribution: Wikipedia and Wikidata, CC BY-SA. See the repository `NOTICE.md`.

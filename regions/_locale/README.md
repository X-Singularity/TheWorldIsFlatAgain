# Chinese and English names

`zh.json` holds the Simplified-Chinese names for every first-level region of the regional maps,
in the same order as each region's `web/data/states.json`. `cities_zh.json` maps GeoNames city
ids to Chinese names. The committed data carries **both languages**:

- states: `name` (Chinese, default), `name_zh`, `name_en`;
- cities: `name`, `name_zh`, `name_en`, `full`, `full_zh`, `full_en`;
- lenses and groups: `name`, `name_zh`, `name_en`, and lens `description_en`.

Region names were generated from English Wikipedia articles and Wikidata `zh-hans` / `zh` labels
(CC BY-SA), simplified with `zhconv`, with ambiguous cases fixed by hand. City names come from
Wikidata `P1566` lookups, country-validated Wikipedia searches and an exact-settlement pass,
plus a manual list; coverage is about 99% of cities.

## After rebuilding a region

The builders write the local names again, so re-apply the bilingual mapping:

```bash
uv run python regions/_locale/apply_names.py
```

It keeps the English first-level names, reads the English city names from the raw GeoNames CSVs
in `data/raw/cities_*.csv`, and sets the Chinese fields from the two mappings. The browser uses
`name_en` (and `full_en`, `description_en`) when `?lang=en`, and the Chinese fields otherwise.

Attribution: Wikipedia and Wikidata, CC BY-SA. See the repository `NOTICE.md`.

# Chinese region names

`zh.json` holds the Simplified-Chinese names for every first-level region of the regional
maps, in the same order as each region's `web/data/states.json`. The names were generated in
the `chinaciv` prototype from English Wikipedia articles and Wikidata `zh-hans` / `zh` labels
(CC BY-SA), converted to Simplified Chinese with `zhconv`, with ambiguous cases fixed by hand.

## After rebuilding a region

The builders write the English names again, so re-apply the mapping:

```bash
uv run python regions/_locale/apply_zh.py
```

It updates `states.json`, the state entries in `world.json`, and the region suffix of each
city's `full` label. `cas` is present in the mapping but skipped until `regions/cas/` exists.

Attribution: Wikipedia and Wikidata, CC BY-SA. See the repository `NOTICE.md`.

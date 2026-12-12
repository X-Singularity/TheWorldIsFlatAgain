# World overview / 世界总图

A standalone static page at `/world/`: one Equal Earth map of 175 countries,
colored by the 15 regional visualizers. Clicking a country or a legend entry
opens that region's site. It shares the project's dark palette but not the
browser engine.

## Files

- `index.html`, `world.css`, `world.js` — the page; no build step or framework.
- `data/world.json` — committed output: pre-projected SVG path strings, country
  names (`name`, `name_zh`), population, and region metadata.
- `region-map.json` — one region per country (`ADM0_A3` codes), plus excluded
  territories. Everything else is drawn as `other` and has no link.

## Rebuild

```bash
uv run python tools/build_world.py
```

The builder downloads Natural Earth 1:110m Admin 0 Countries into the
git-ignored `data/raw/` cache, projects it with [Equal
Earth](https://en.wikipedia.org/wiki/Equal_Earth_projection), and writes
`data/world.json`. The output is deterministic; commit it so the Pages build
needs no network access.

To change region membership, edit `region-map.json` and rebuild. A country
listed under two regions is a build error.

## Notes

- Several regional builds overlap: Mexico is also in North America, Egypt in
  Africa, the UK in Europe, Belarus/Ukraine in Europe, and Cyprus in the Middle
  East. The overview links to one region per country; see the `note` in
  `region-map.json`.
- Natural Earth 1:110m is public domain. It is a small-scale reference map, not
  an authoritative boundary depiction; the China region remains a prototype
  without map review. See `NOTICE.md`.

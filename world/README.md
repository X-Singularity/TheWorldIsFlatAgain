# World overview / 世界总图

A standalone static page at `/world/`: one Winkel Tripel map of 175 countries,
colored by the 20 visa-region categories (one of them, Taiwan/Hong Kong/Macao,
is paused and not linked). Clicking a country or a legend entry opens that
region's site. It shares the project's dark palette but not the browser engine.

## Interaction

- Wheel or pinch to zoom; drag to pan; double-click to zoom in.
- Search countries and regions in Chinese or English. Selecting a result zooms to
  the country, highlights it, and offers a link to its regional site.
- Hover or keyboard-focus a legend entry to highlight that region and dim the rest.
- Legend cards, the country selection and the hover tooltip show the matching visa
  guide's review date when one exists; the page fetches `../visa/data/guides.json`
  optionally and ignores failures so the map still works without it.
- Zoom in/out/reset buttons; reset returns to the full Winkel Tripel view and clears
  the selection/search.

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

- The visa-region layout keeps one region per country: the Schengen `eu` site
  and `eur` Other Europe site share no countries; the UK, Belarus, Russia and
  Ukraine have their own sites. Greenland and North Korea have no regional
  site and are drawn as `other`. The Taiwan/Hong Kong/Macao category is paused
  (`hkmotw`), so Taiwan is drawn with its own category but has no link; Hong
  Kong and Macao are not present in Natural Earth 1:110m.
- Natural Earth 1:110m is public domain. It is a small-scale reference map, not
  an authoritative boundary depiction; the China region remains a prototype
  without map review. See `NOTICE.md`.

# Changelog

## v0.2.1 — 2026-12-11

English text for the Almanac and nation panels.

- Nation vintage/GDP vintage, yield descriptions, source descriptions and used-for tags now
  carry English text; `?lang=en` swaps them in, `?lang=zh` keeps the Chinese.
- `regions/_locale/apply_names.py` is now idempotent and also fills the long descriptions.
- 205 tests pass.

## v0.2.0 — 2026-12-11

Complete bilingual names and number units on the regional sites.

- `?lang=en` (or the in-app toggle) now shows English region and city names, English
  lens/group names and descriptions, the English top-bar region name, and K/M/B/T number
  units; `?lang=zh` keeps the Chinese names and 万/亿/万亿 units.
- The committed data adds `name_zh`/`name_en` and `full_zh`/`full_en` for first-level regions
  and cities, plus English lens and group names. Re-apply after a rebuild with
  `regions/_locale/apply_names.py`.
- Added `engine/js/region-names.js` (top-bar name and an English-name interceptor for the data
  the app fetches) and made `format.js` language-aware.
- Remaining: long-form Almanac and nation descriptions, and a few source labels, stay in the
  source language.

## v0.1.0 — 2026-12-11

The first public milestone: one monorepo of static, Civilization-style visualizers built from
public data.

### Regions

Fourteen public maps:

- United States (`us`), United Kingdom (`uk`), Europe (`eu`), North America (`na`), Middle East
  (`me`), Southeast Asia (`sea`), Japan & Korea (`jpkr`), Latin America & the Caribbean (`lac`),
  Australia & New Zealand (`anz`), Russia/Belarus/Ukraine (`rus`), South Asia (`sas`), Africa
  (`afr`), Central Asia (`cas`), and China (`china`), deployed as a prototype with the caveats
  in [`NOTICE.md`](NOTICE.md).

### What's in it

- One shared browser engine (ES modules + Canvas 2D) and a standalone Python pipeline per region.
- Hex terrain from elevation and land cover, cities with yield banners, resources,
  infrastructure, lenses, City View and Advisors.
- Simplified-Chinese region and city names, English page titles, and the existing `?lang=zh|en`
  UI toggle.
- One landing page with a path per region, a GitHub Pages deployment, and a weekly live check.
- 201 tests, a commit-message normalization hook, and README/CONTRIBUTING in ten languages.
- Data provenance and licences in [`NOTICE.md`](NOTICE.md) and each site's Almanac.

### Known limitations

- The English UI toggle is partial and region/city names stay Chinese; full bilingual data is
  future work.
- China uses DataV-derived geometry and has not gone through map review (审图号); see
  [`NOTICE.md`](NOTICE.md).
- Large regions such as Africa ship a ~4 MB `world.json`; a slow first load is possible on slow
  networks.

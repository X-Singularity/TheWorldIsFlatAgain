# Changelog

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

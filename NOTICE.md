# Notices and attribution

TheWorldIsFlatAgain is a multi-region, Civilization-style visualizer of real places built
from public data. It combines two codebases:

- **usaciv** — the United States visualizer by Andrej Karpathy (MIT), <https://karpathy.ai/usaciv/>.
  The shared browser engine (`web/`), the Python pipeline (`pipeline/`), the tests (`tests/`)
  and `docs/DATA_CONTRACTS.md` come from usaciv. The upstream MIT licence is reproduced in
  [`LICENSES/usaciv-MIT.txt`](LICENSES/usaciv-MIT.txt); see the
  [`LICENSES/README.md`](LICENSES/README.md) index for scope. Its copyright notice is retained.
- **chinaciv** — a prototype project that adapted the usaciv engine to China and then to twelve
  further regions (UK, EU, North America, Middle East, Southeast Asia, Japan/Korea, Latin
  America & the Caribbean, Australia/New Zealand, Russia, South Asia, Africa, Central Asia).
  Its region pipelines and generated datasets were imported into `regions/` and
  `regions/*/web/data/`. The import was refreshed from the source prototype at `0b2884e`.

Nothing here is a game. It is a visualizer: every number traces back to a public source in the
in-app Almanac. The **code** is MIT; the **data** is not, and is used under the licences below.

## Local changes to usaciv

- the `pipeline/` command line gained `region` and `site` commands for the non-US pipelines;
- region pipelines moved to `regions/<region>/`, with their generated data in
  `regions/<region>/web/data/`;
- a shared site assembler (`pipeline/site.py`) and a GitHub Pages workflow build one static
  site with a landing page and one sub-path per public region;
- a zero-dependency landing page and per-region metadata (`regions/<region>/region.json`).

## Data attribution

| Data | Source | Licence | Notes |
|---|---|---|---|
| Province / county boundaries (China) | geoBoundaries CHN ADM1/ADM2 | Public domain / PDDL 1.0 | ADM1 province attribution; ADM2 county lookup |
| Prefecture outlines / centres (China) | Aliyun DataV areas_v3 | Terms of service — **prototype use** | GCJ-02, ~100 m offset; included in the deployed China prototype; Aliyun's terms may not permit redistribution |
| Terrain | ETOPO1 via NOAA ERDDAP | Public domain | ~37 km sampling (`fetch_landcover` can densify) |
| Land cover | ESA CCI Land Cover 300 m (2020) | Free with attribution | Read via Planetary Computer, downsampled |
| Hex / county population | Kontur Population 22 km H3 (2023-11) | CC BY | Coarse global raster, area-apportioned |
| Province population calibration | National Bureau of Statistics compilations | CC BY-SA | Scaled to the national total; an estimate, not a census |
| Rivers / lakes / neighbours | Natural Earth 1:50m | Public domain | |
| World overview boundaries | Natural Earth 1:110m Admin 0 Countries | Public domain | `world/data/world.json`; projected to Equal Earth by `tools/build_world.py` |
| Province GDP / population | NBS / provincial bulletins (Wikipedia compilations) | CC BY-SA | 2024 vintage, spread uniformly over province hexes |
| Prefecture GDP | City statistical yearbooks (Wikipedia compilations) | CC BY-SA | 2021 vintage |
| Power plants | WRI Global Power Plant Database | CC BY 4.0 | Sites above a size threshold |
| Airports | OurAirports | Public domain | Large / medium airports |
| US data | See `docs/DATA_CONTRACTS.md` and the in-app Almanac | Public / per-source | The US pipeline keeps usaciv's original provenance |
| Chinese region and city names | English Wikipedia + Wikidata (`zh-hans` / `zh`, `P1566`) | CC BY-SA | `regions/_locale/{zh,cities_zh}.json`; re-apply after builds |
| South Asia / Africa / Central Asia data | geoBoundaries, Natural Earth, ETOPO1, Kontur, WRI, OurAirports | Per source | See the per-region `NOTICE.md` files |
| Mongolia boundaries | geoBoundaries MNG ADM1 | Public domain / ODbL | 21 aimags + Ulaanbaatar (`regions/mng/`) |
| Mongolia population | WorldPop 1 km (2020); Natural Earth 2019 country totals | CC BY 4.0 / public domain | Allocated to aimags; see the in-app Almanac |
| North Korea boundaries | geoBoundaries PRK ADM1 | Public domain / ODbL | 11 first-level regions in `regions/jpkr/` |
| North Korea population / GDP | UN/World Bank population estimate; external 2023 nominal-GDP estimate | Estimate | No official GDP series; labelled as an estimate in the Almanac |

CC BY and CC BY-SA material requires attribution; CC BY-SA compilations are shared under the
same licence. The MIT licence of the code does not cover any of this data.

## China scope

The China map is **deployed as a prototype** at the maintainer's decision:

- The generated China map data is committed and served by the GitHub Pages workflow.
- Aliyun DataV prefecture geometry is included. Its terms limit it to local prototypes; the
  maintainer has accepted that the deployed prototype may not be permitted to redistribute it.
  Replace it with a compliant source before mirroring or commercial use.
- The open boundary files (geoBoundaries, Natural Earth) are prototype data and do **not** follow
  the official Chinese boundary depiction.
- Publicly publishing a map of China requires standard-map review (审图号). This project has not
  gone through that process. Do not present the site as an official or map-approved map. For a
  compliant public deployment, replace the base data (for example 天地图) and obtain review.
- A compliance switch exists in `regions/china/region.json`; it is off for the prototype.
  Enabling it requires replacing the data and a real 审图号, and the site build refuses a
  half-configured notice. See `docs/china-compliance.md`.
- `/china/official/` is the compliance-oriented view: it displays only the official 天地图
  basemap and labels and adds no custom boundaries or project geometry. It requires a
  referer-restricted browser key, injected at build time from the `TIANDITU_KEY` secret and
  never committed. The 4X hex map remains a prototype.
- No military, religious, ethnic or county-microdata layers are included; `military.json`,
  `wonders.json` and `trade.json` are intentionally empty placeholders for China.

The other regions use open data and are deployed publicly. Their per-region notes live in
`regions/<region>/README.md`.

Some small countries and territories are included as **country-level units** in a neighbouring
regional build rather than as separate sites: Armenia, Azerbaijan, Georgia and Northern Cyprus
in `me`; Fiji, New Caledonia, Papua New Guinea, Solomon Islands and Vanuatu in `anz`; Greenland
in `na`; and the Falkland Islands in `lac`. They use Natural Earth country geometry and 2019
population/GDP estimates, not full ADM1 subdivisions. Northern Cyprus is a disputed entity and
is labelled as such in the Almanac; this is not a political endorsement.

# Regional top universities / 地区大学排名

Each public regional map has a **Universities / 世界排名大学** entry in its
top bar, which opens the Almanac's Universities page. The page lists the
universities located in that region that appear in the **QS World University
Rankings 2027 global top 100**, with their global rank, city, country and a link
to the QS profile.

The ranking snapshot is committed at
[`data/qs-2027-top100.json`](data/qs-2027-top100.json), extracted from the
public QS World University Rankings 2027 endpoint (`nid=4153156`). It records:
rank, display rank (`=2` for ties), name, city, country, Chinese country label,
QS profile URL and the mapped region id. Universities in Hong Kong, Singapore
and Taiwan are kept in the snapshot with `region_id: null` because those places
do not currently have a public regional map site (Hong Kong/Macao/Taiwan is
paused).

Country-to-region mapping follows the visa-region layout:

- United States `us`, Canada `ca`, United Kingdom `uk`
- Schengen countries (Switzerland, Germany, France, Netherlands, Belgium, Sweden,
  Italy, Denmark, …) `eu`; Ireland and other non-Schengen Europe `eur`
- Australia `au`, New Zealand `nz`, Japan `jp`, South Korea `kr`, China `china`
- Malaysia `sea`, Saudi Arabia `me`, Argentina `lac`

## Rebuilding

Edit or replace the canonical snapshot, then distribute it to every public
region's `data/universities.json` (US uses `web/data/universities.json`):

```bash
python tools/build_universities.py
```

The page renders an empty state for regions without a top-100 university
(Africa, Central Asia, South Asia, Pacific Islands, Russia/Belarus/Ukraine,
Mongolia).

![Universities page on the UK map](../docs/images/screens/universities.jpg)

## Attribution

Rankings are published by **QS Quacquarelli Symonds**. This project is not
affiliated with QS; each regional page links to the official QS ranking and
notes the review date. University names follow QS official English names.

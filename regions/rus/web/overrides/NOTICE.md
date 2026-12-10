# Notices — Russia, Belarus & Ukraine prototype

Reuses the **usaciv** engine by Andrej Karpathy (MIT,
<https://karpathy.ai/usaciv/>); licence in [LICENSE](LICENSE).

## Data attribution

- **Natural Earth** 1:110m countries / 1:50m lakes & rivers — public domain.
- **geoBoundaries** RUS / BLR / UKR ADM1 — public domain / ODbL.
- **ETOPO1** — NOAA NCEI, public domain (via ERDDAP).
- **ESA CCI Land Cover 300m (2020)** — ESA CCI, free with attribution.
- **WorldPop 1 km population (2020)** — WorldPop, CC BY 4.0.
- **Kontur Population 22 km H3 (2023-11)** — Kontur / HDX, CC BY.
- **GeoNames cities15000** — GeoNames, CC BY 4.0.
- **Global Power Plant Database** — World Resources Institute, CC BY 4.0.
- **OurAirports** — public domain.

## Scope

Prototype: Russia (83 federal subjects), Belarus (7) and
Ukraine (27), 117 first-level regions in total. Longitudes are unwrapped to
0–210° so Chukotka sits east of the rest of Russia rather than wrapping across
the antimeridian. Population is from WorldPop 1 km rasters summed per region
and hex; country GDP (Natural Earth 2019) is apportioned by population.
Borders are drawn as delivered by the public boundary datasets; neighbours are
shown as foreign terrain only.

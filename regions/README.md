# regions/

One subdirectory per regional pipeline. The browser engine is shared and lives
in `web/`; these directories hold only data work and branding.

## Contract

| Path | Meaning |
|---|---|
| `region.json` | identity and metadata: `id`, `title`, `native`, `description`, `public`, `scripts` |
| `build_<id>.py` | standalone builder; reads `data/raw/` and writes `web/data/*.json` |
| `fetch_*.py` | optional downloaders; write the shared `data/raw/` cache |
| `web/data/` | generated JSON the browser loads (committed for public regions) |
| `web/overrides/` | files that replace the shared engine's, by the same relative path (e.g. `index.html`, `js/i18n.js`) |
| `README.md` | region-specific data notes and caveats |

`scripts` in `region.json` names the files to run:

```json
"scripts": { "build": "build_uk.py", "fetch": "fetch_uk.py", "landcover": "fetch_landcover_uk.py" }
```

## Commands

```bash
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all uk
uv run --group regions python -m pipeline region serve uk
uv run python -m pipeline site build            # all public regions → _site/
uv run python -m pipeline site build uk china   # named regions, for local preview
```

The US is the built-in region: its pipeline is `pipeline/`, its site is `web/`,
and it has no region scripts. `region build us` delegates to `pipeline build`.

Raw downloads (`data/raw/`, shared by every region) and built sites (`_site/`,
`sites/`) are not committed. Generated China data is deliberately not committed
either — see `NOTICE.md`.

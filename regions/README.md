# regions/

One subdirectory per regional pipeline. The browser engine is shared and lives
in `web/`; these directories hold only data work and branding.

The visa-region layout (`ca`, `au`, `nz`, `pac`, `jp`, `kr`, `eu`, `eur`) is
derived from the former regional builds by `tools/split_region.py`; those
datasets keep the source geometry and are regenerated with that script. The
paused `hkmotw` category has metadata only and is not deployed.

## Contract

| Path | Meaning |
|---|---|
| `region.json` | identity and metadata: `id`, `title`, `native`, `description`, `site_title`, `default_lang`, `public`, `scripts` |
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
uv run python regions/_locale/apply_names.py    # re-apply bilingual names
uv run python -m pipeline site build            # all public regions → _site/
uv run python -m pipeline site build uk china   # named regions, for local preview
```

The US is the built-in region: its pipeline is `pipeline/`, its site is `web/`,
and it has no region scripts. `region build us` delegates to `pipeline build`.
A regional build regenerates the local names; run `regions/_locale/apply_names.py` afterwards
to restore the bilingual `name_zh`/`name_en` (and `full_zh`/`full_en`) fields.

Raw downloads (`data/raw/`, shared by every region) and built sites (`_site/`,
`sites/`) are not committed. China is deployed as a prototype, so its generated data
is committed; read `NOTICE.md` before changing it.

## Adding a region

1. Create `regions/<id>/`.
2. Add `build_<id>.py`, standalone. Use the monorepo paths:

   ```python
   ROOT = Path(__file__).resolve().parents[2]      # repository root
   RAW = ROOT / "data" / "raw"                     # shared download cache
   OUT = ROOT / "regions" / "<id>" / "web" / "data"
   ```

3. Add optional downloaders (`fetch_<id>.py`, `fetch_landcover_<id>.py`); they write `RAW`.
4. Write `regions/<id>/region.json` with `id`, `title`, `native`, `description`,
   `site_title` (the `<title>`/social title), `default_lang` (`"en"` or `"zh"`),
   `public` and `scripts` (see any existing region). Set `"public": false` if the data
   may not be redistributed or deployed. The assembler writes the title, description,
   `<html lang>` and the UI's default language from these fields.
5. Put the files that differ from the shared engine in `web/overrides/`, keeping their
   relative paths — typically `index.html`, `js/i18n.js`, `js/format.js`, `og-image.png`,
   `LICENSE`, `NOTICE.md`. If a file is identical to `engine/`, leave it out.
6. Build and assemble:

   ```bash
   uv run --group regions python -m pipeline region build <id>
   uv run python -m pipeline site build <id>
   uv run python -m unittest discover -s tests
   ```

7. Commit `web/data/` (public regions only) and the overrides, not `data/raw/`.

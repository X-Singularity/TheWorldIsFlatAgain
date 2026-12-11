# China map compliance / 中国地图合规

The China site is currently a deployed **prototype** (`compliance.enabled` is
`false`): its geometry is DataV-derived, its boundaries are not the official
depiction, and it has **no 审图号 (map review number)**. See `NOTICE.md`.

Making the map compliant is a **data and review** change, not a config flag.
The code can only display the required notice and refuse an incomplete one.

## Required inputs (not included in this repository)

1. **Approved geometry.** Replace the DataV prefecture geometry with a source
   whose licence permits redistribution and whose boundaries follow the
   official Chinese depiction — for example 天地图 or an approved provider.
   Rebuild `regions/china/web/data/*.json` from that source.
2. **Map review (审图号).** A review number issued for the exact map product
   you will publish. The number covers that map, at that scale, in that form;
   it cannot be borrowed from another map or from the repository in general.
   Confirm that hosting the interactive form on GitHub Pages is covered.
3. **Attribution and licence.** The source's required attribution and any
   conditions on redistribution and derivative maps.

## Switch it on

After replacing the data and completing review, set the metadata in
`regions/china/region.json`:

```json
"compliance": {
  "enabled": true,
  "review_number": "GS(20XX)XXXX号",
  "attribution": "天地图 / <required attribution>",
  "note": "Review reference and contact for the approval."
}
```

Then rebuild and check:

```bash
uv run --group regions python -m pipeline region build china
uv run python -m pipeline site build --out _site
uv run python tools/check_site.py _site
```

The build swaps the prototype banner for:

> 审图号：GS(20XX)XXXX号 · 天地图 / … · Map review no. GS(20XX)XXXX号

If `enabled` is `true` but `review_number` or `attribution` is empty, the site
build exits with an error instead of publishing a half-configured notice.
`python -m pipeline site build` applies the switch to every assembled region;
regions without a `compliance` block are unaffected.

## What the switch does not do

- It does not verify that the geometry is approved — that is a review and
  data-provenance task.
- It does not obtain or validate a 审图号.
- It does not make the prototype data compliant.

If review cannot be completed, leave `enabled` at `false` and keep the
prototype banner, or unpublish the China site.

## Current status

- `enabled`: `false`
- Geometry: Aliyun DataV areas_v3 (prototype use; see `NOTICE.md`)
- 审图号: none
- The prototype banner remains visible in the map UI.

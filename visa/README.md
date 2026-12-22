# Visa guides and planning self-check / 签证指南与规划自测

Standalone static pages at `/visa/`:

- `index.html` — visa application guides for mainland Chinese residents
- `plan.html` — local-only information self-check for study/work/skilled/family
  pathways (Canada, Australia, United Kingdom, New Zealand, Japan, South Korea, United States, Hong Kong, Singapore)

Both pages are assembled by `pipeline/site.py` (`assemble_visa`) and deployed by
the Pages workflow. They share the project's dark palette but not the map
engine.

## Data contracts

### `data/guides.json`

```json
{
  "version": 1,
  "updated": "2026-12-21",
  "disclaimer_zh": "…",
  "disclaimer_en": "…",
  "guides": [
    {
      "id": "us",
      "region_id": "us",
      "title_zh": "美国签证",
      "title_en": "United States visa",
      "subtitle_zh": "…",
      "subtitle_en": "…",
      "updated_zh": "内容整理：…",
      "updated_en": "Content reviewed: …",
      "summary_zh": "…",
      "summary_en": "…",
      "official_links": [
        {"label_zh": "…", "label_en": "…", "url": "https://…"}
      ],
      "extended_links": [
        {"label_zh": "VisitTheUSA PDF（扩展资料）", "label_en": "VisitTheUSA PDF (further reading)", "url": "files/VisitTheUSA.pdf"}
      ],
      "types": [
        {"name_zh": "…", "name_en": "…", "desc_zh": "…", "desc_en": "…"}
      ],
      "steps": [
        {"title_zh": "…", "title_en": "…", "detail_zh": "…", "detail_en": "…"}
      ],
      "documents": [
        {"name_zh": "…", "name_en": "…", "detail_zh": "…", "detail_en": "…"}
      ],
      "notes": [{"zh": "…", "en": "…"}]
    }
  ]
}
```

Rules for adding or updating a guide:

- For map-backed guides, the guide `id` must match a public region in
  `regions/<id>/region.json` and `region_id` is that id; the guide page links
  back to `../<id>/`.
- Standalone guides (currently `hk` and `sg`, which have no public region site)
  set `"region_id": null` so no map link is rendered.
- Every guide needs at least one `https://` official link, bilingual title,
  summary, steps, documents and notes, plus a review/update stamp.
- `extended_links` may point to a local file under `visa/files/` (for example
  the US guide's `files/VisitTheUSA.pdf`); these files are copied into
  `/visa/files/` when the site is assembled.
- Keep entries as general information with official links and a clear
  disclaimer. Do not promise approval or present the page as legal advice.
- After adding a guide, rebuild the site; the regional map top bars
  automatically deep-link to `../visa/?guide=<id>` when the guide exists.

### `data/plan.json`

The planning self-check is rules-based and runs entirely in the browser. It
contains:

- `questions`: selectable fields (`region`, `goal`, `age`, `education`,
  `language`, `experience`, `funds`) with bilingual option labels.
- `regions`: for each region, `pathways` with `goal` (`study`, `work`,
  `skilled`, `family`), bilingual titles/summaries, an official URL, reference
  `signals` (`field`, accepted option ids, `points`, bilingual note), and
  bilingual `verify_zh`/`verify_en` lists.
- A disclaimer making clear that results are an information screen, not an
  eligibility assessment, legal advice or a promise of any outcome.

The page calculates a qualitative match label from the selected answers and
shows matched signals and items still to verify. It never sends or stores
answers.

## Build and checks

```bash
python3 -m pipeline site build
python3 tools/check_site.py _site
python3 tools/check_live.py            # after deploy
python3 -m pytest -q tests/test_visa.py
```

`tests/test_visa.py` validates the schema, bilingual fields, official HTTPS
links, page assets and the site/package/live-check wiring.

## Caveats

Visa rules, fees, appointment systems and links change frequently. These pages
are maintained as an information index; review the stamps and official links
before making decisions. The Taiwan/Hong Kong/Macao (`hkmotw`) map site is
paused; Hong Kong and Singapore have standalone guides on the visa page (no map
site), and Macao/Taiwan are not covered yet.

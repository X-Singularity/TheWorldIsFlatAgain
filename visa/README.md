# Visa guides and planning self-check / 签证指南与规划自测

Standalone static pages at `/visa/`:

- `index.html` — 23 visa/exit-entry guides for mainland Chinese residents:
  US, Canada, UK, EU Schengen, Australia, New Zealand, Japan, South Korea,
  Hong Kong, Singapore, Malaysia, Thailand, UAE, Indonesia, Vietnam,
  Philippines, Turkey, Cambodia, Sri Lanka, Maldives, Nepal, Laos, plus a
  Chinese passport and exit-entry documents guide.
- `plan.html` — local-only information self-check for study/work/skilled/family
  pathways (Canada, Australia, United Kingdom, EU Schengen, New Zealand, Japan,
  South Korea, United States, Hong Kong, Singapore)
- `form.html` — local-only profile card, per-destination form reference (US,
  Canada, UK, EU Schengen, Australia, New Zealand, Japan, South Korea) and
  consistency check. Details persist only in browser localStorage
  (`twifa.profile.v1`), with copy, txt/Markdown export, print/PDF and local
  JSON export/import; nothing is uploaded. Includes a local TD3 passport MRZ
  parser: paste the two 44-character lines, validate check digits, preview,
  then confirm before applying parsed fields to the profile.
- `scan.html` — local-only document scanner/collator: choose images or capture
  photos, reorder, rotate 90°, cycle trim, choose quality (high/standard/compact)
  and PDF page size (A4/Letter), then export a merged multi-page PDF or JPEGs
  using Canvas and a small built-in PDF writer. Images stay in page memory and
  are never uploaded or stored.
- `interview.html` — local-only interview/submission Q&A preparation: filter
  common questions by 8 developed destinations and purpose, show what is being
  checked plus a response framework, and keep answer notes/ready ticks in
  browser localStorage (`twifa.interview.v1`) with copy, txt/Markdown export and
  print/PDF; nothing is uploaded and no model answers or outcome guarantees are
  provided.
- `letters.html` — local-only document templates for a daily **travel
  itinerary**, a **visa cover letter** and an **employment/leave certificate**.
  Prefills matching fields from the local profile (`twifa.profile.v1`), keeps
  edits in `twifa.letters.v1`, generates day lines from travel dates, and
  supports copy/txt/Markdown export/print; templates only organise truthful
  information and never upload data.
- `prepare.html` — local-only **visa preparation center**: reads existing
  browser records (profile, checklist, timeline, interview notes, letter draft)
  for the selected destination, shows overview metrics, preparation steps and
  next-step suggestions, with copy/txt/Markdown export/print. It never uploads
  or modifies the source records.
- `status.html` — local-only **application status & appointment tracker**:
  records stages (preparing / scheduled / submitted / processing / request /
  approved / refused / withdrawn), appointment, submission, deadline and
  decision dates, passport status and notes in `twifa.appstatus.v1`; supports
  summary export/print and `.ics` calendar export via `timeline-ics.js`.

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
      "tags": ["visit", "study", "work", "family"],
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
        {"label_zh": "VisitTheUSA PDF（扩展资料）", "label_en": "VisitTheUSA PDF (further reading)", "url": "files/VisitTheUSA.pdf",
         "source_url": "https://www.visittheusa.com/", "source_label_zh": "VisitTheUSA 官网", "source_label_en": "VisitTheUSA official site"}
      ],
      "eligibility": [{"zh": "…", "en": "…"}],
      "types": [
        {"name_zh": "…", "name_en": "…", "desc_zh": "…", "desc_en": "…"}
      ],
      "steps": [
        {"title_zh": "…", "title_en": "…", "detail_zh": "…", "detail_en": "…"}
      ],
      "documents": [
        {"name_zh": "…", "name_en": "…", "detail_zh": "…", "detail_en": "…"}
      ],
      "fees": {"zh": "…", "en": "…"},
      "timing": {"zh": "…", "en": "…"},
      "after_arrival": [{"zh": "…", "en": "…"}],
      "faq": [{"q_zh": "…", "q_en": "…", "a_zh": "…", "a_en": "…"}],
      "notes": [{"zh": "…", "en": "…"}]
    }
  ]
}
```

Rules for adding or updating a guide:

- For map-backed guides, the guide `id` must match a public region in
  `regions/<id>/region.json` and `region_id` is that id; the guide page links
  back to `../<id>/`.
- Standalone guides (currently `hk`, `sg`, `cn`, `my`, `th`, `ae`, `id`, `vn`,
  `ph`, `tr`, `kh`, `lk`, `mv`, `np` and `la`, which have no public region site)
  set `"region_id": null` so no map link is rendered. `cn`, `my`, `th`, `ae`,
  `id`, `vn`, `ph`, `tr`, `kh`, `lk`, `mv`, `np` and `la` also set
  `"plan_region": null` and `"show_universities": false` to hide the planning
  CTA and QS list.
- Every guide carries `tags`: a non-empty list drawn from `visit`, `study`,
  `work`, `family`, `skilled` and `documents`. The sidebar purpose/audience
  quick filter uses these tags and supports direct URLs such as
  `?tag=study` (also `?tag=visit`, `work`, `family`, `skilled`, `documents`);
  the tag is combined with the region filter and cross-guide search. The
  landing page quick filters and the planning self-check link to these filtered
  views. Map-backed guides' review dates (from `updated_zh`/`updated_en`) are
  also shown on the landing page region cards, the world legend/selection and
  易签宝 destination cards.
- Every guide needs at least one `https://` official link, bilingual title,
  summary, appointment, eligibility, types, steps, documents, fees, timing,
  after-arrival points, FAQ, notes and a review/update stamp. Fees and
  processing-time notes keep to general rules and link to official sources
  rather than volatile amounts or fixed durations. `appointment` carries
  bilingual `districts_*`, `booking_*` and `notes_*` guidance for consular
  districts and booking channels. Guides with in-person missions/centres in
  mainland China may also carry `china_offices`: bilingual `note_*`, a
  `verified` date, plus `offices[]` with `city_*`, `name_*`, `type_*`,
  `address_*` and an official `url`; these render as address cards with a
  feedback link and are included in search and exports.
- The US guide may carry `administrative_processing` (221(g)/Administrative
  Processing summary, sections and sample answers), `b1b2_purposes` (common
  business/tourism purposes and reminders) and `student_leave_letter`
  (bilingual student leave approval letter template and tips). These are
  rendered as dedicated sections, included in cross-guide search and shown in
  易签宝.
- Developed-destination guides (`us`, `ca`, `uk`, `eu`, `au`, `nz`, `jp`, `kr`)
  carry `deep_service`: bilingual `title_*`, `intro_*`,
  `sections[].title_*` + `items[].zh/en` (application strategy, funding/ties,
  interview or submission, refusal/evidence and after-approval points) and
  `reminders[].zh/en`. It renders as a dedicated **Deep service** section,
  is indexed by cross-guide search and is shown in 易签宝.
- The US guide may carry `invitation_letters`: grouped trade-show/conference
  entries (`title_zh/en`, `intro_zh/en`, `groups[].title_zh/en`,
  `items[].name_zh/en/city_zh/en/dates_zh/en/note_zh/en/url`, optional
  `status_zh/en`, `apply_zh/en`, `lead_zh/en`, `reminders[].zh/en`)
  describing visa support letters. It is rendered as its own section, included
  in cross-guide search and the same data is shown in 易签宝.
- `extended_links` may point to a local file under `visa/files/` (for example
  the US guide's `files/VisitTheUSA.pdf` and public reference PDFs under
  `visa/files/us/` such as the I-765 packet, DS-160 change instructions and
  EducationUSA handbooks); these files are copied into `/visa/files/` when the
  site is assembled. Personal documents must never be added to the repo.
  Extended links may also carry `source_url` plus `source_label_zh` /
  `source_label_en` to show the official download page next to the local file;
  source URLs are included in `tools/check_links.py`.
- `data/universities.json` is a copy of the QS top-100 snapshot written by
  `tools/build_universities.py`. The guide page filters it by `region_id`
  (map-backed guides), or by `university_country` for standalone guides such as
  `hk` and `sg`.
- The EU Schengen guide may carry `country_portals`: a list of
  `{id, name_zh, name_en, notes_zh, notes_en, links:[{label_zh,label_en,url}]}`
  cards for main destination countries. Their URLs are included in
  `tools/check_links.py`.

![Schengen country portals](../docs/images/screens/schengen.jpg)
- The sidebar list and search results include a **Compare / 对比** checkbox.
  Selecting 2–3 destinations opens a side-by-side table above the guide layout
  (summary, tags, updated date, official links, visa types, steps, documents,
  fees/timing, planning link and QS university reference). The state is kept in
  the URL as `?compare=ca,uk` (max 3, invalid/duplicate ids ignored) and
  combines with `tag`, `q`, `guide` and `lang`. The comparison can be copied to
  the clipboard or printed via `@media print`; all calculations are local.
- Local records can be exported/imported as a versioned JSON backup
  (`format: "twifa-local-backup"`, `version: 1`) via the sidebar **Export /
  Import backup** controls and the preparation center backup card. The shared
  `local-backup.js` helper validates the file, shows a preview with counts, and
  lets the user merge or replace checklists (`twifa.checklist.v1.*`), timelines
  (`twifa.timeline.v1.*`), saved applications (`yqbao.my.v1`), optional
  language preference, profile (`twifa.profile.v1`), interview notes
  (`twifa.interview.v1`), letter drafts (`twifa.letters.v1`) and application
  status records (`twifa.appstatus.v1`). Merge preserves existing fields and
  fills missing ones; replace clears existing local records and writes the
  backup sections. Nothing is uploaded; the same backup works in `/yqbao/`.
- Document checkboxes are stored only in the browser (`twifa.checklist.v1.<id>`);
  clearing ticks removes the key. No checklist data is uploaded.
- Each guide's **Application timeline / 办理时间线** takes a planned travel date
  and a lead time in weeks (stored under `twifa.timeline.v1.<id>` locally) and
  lays out the guide steps backwards as an example schedule. When a date is set,
  **Export calendar (.ics)** generates all-day calendar events locally via the
  shared `timeline-ics.js` helper (stable UIDs, escaped/folded text, CRLF) for
  import into a calendar app; the same button is available in 易签宝. The checklist can
  be printed/saved as PDF (`window.print()`) or downloaded as a local `.txt`,
  `.md` or standalone `.html` file; exports include ticked documents, the
  timeline (if set), official links and the disclaimer. Print styles live in
  `@media print` in `visa.css`.
- Long guides get a generated **On this page / 本页目录** anchor bar. The sidebar
  search box searches across all guides (current and alternate language text)
  with highlighted snippets and an optional region filter; results jump to the
  matching guide.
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
- `regions.*.graduate_routes`: post-study work and long-term residence steps
  (`id`, bilingual `title`/`summary`, `official_url`) plus bilingual title/note;
  shown for the `study` and `work` goals and checked by `tools/check_links.py`.
- A disclaimer making clear that results are an information screen, not an
  eligibility assessment, legal advice or a promise of any outcome.

The page calculates a qualitative match label from the selected answers and
shows matched signals and items still to verify. It also offers a comparison
strip of up to three other destinations for the same goal, using the current
answers. Deep links like `plan.html?region=eu&goal=study` prefill the form; the
visa guide page links to the matching region. Results can be copied or exported
locally as `.txt`, `.md` or standalone `.html` (and printed via `@media print`
using a print-only result summary); nothing is uploaded. It never sends or
stores answers.

## Build and checks

```bash
python3 -m pipeline site build
python3 tools/check_site.py _site
python3 tools/check_live.py            # after deploy
python3 tools/check_links.py           # official links in guides/plan data
python3 -m pytest -q tests/test_visa.py
```

Set `--json report.json --history history.json --summary summary.md` to save a
full JSON report, a compact last-26-runs history and a Markdown summary. The
weekly **Link check** workflow uses these plus a cached history and uploads a
`link-check-report` artifact (retained 90 days); it writes the summary to the
run's job summary and uses `tools/link_check_issue.py` to create or update a
single `Link check: dead official links` issue when 404/410 links appear, closing
it automatically once they recover. `--dry-run` on the issue script prints the
body locally.

`tests/test_visa.py` validates the schema, bilingual fields, official HTTPS
links, page assets and the site/package/live-check wiring.

## Caveats

Visa rules, fees, appointment systems and links change frequently. These pages
are maintained as an information index; review the stamps and official links
before making decisions. The Taiwan/Hong Kong/Macao (`hkmotw`) map site is
paused; Hong Kong and Singapore have standalone guides on the visa page (no map
site), and Macao/Taiwan are not covered yet.

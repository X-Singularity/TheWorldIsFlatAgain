# Changelog

## v0.5.44 — 2026-12-31

- Extended shared local backup/restore to include profile fields, interview
  preparation answers and checked questions, letter drafts and per-destination
  application status records; added a preview/merge/replace backup card to the
  visa preparation center while keeping the format backward compatible.
- Updated 易签宝 backup previews with the new tool counts and bumped the Service
  Worker cache to `yqbao-v17`.
- Updated GitHub Actions dependencies (`actions/cache` v6,
  `actions/upload-artifact` v7) and the Python dev dependency `pypinyin` 0.56.0;
  made the link-check workflow test accept any action major version.
- Synced the new local backup tools into the 易签宝 iOS Capacitor shell and
  bumped the iOS build to `1.0.1 (build 3)`.

## v0.5.43 — 2026-12-30

- Added mainland China office verification dates and a "report an address issue"
  link in the visa guides and 易签宝.
- Added the 易签宝 iOS Capacitor shell with a web-asset sync script, on-device
  share-sheet fallback for exported JSON/PDF/text files, and an in-repo iOS
  project.
- Added a three-step start wizard on the 易签宝 home screen (purpose →
  destination → optional target date) that adds the guide to My apps and
  prefills the timeline date.
- Added combined `.ics` export for all recorded application status dates.
- Added identity-specific document reminders in the visa preparation center
  (employed, self-employed, student, retired, unemployed) with local checks.
- Added local family/travel companion profiles to the form reference, including
  summary/print output and JSON export/import.
- Added an on-page table of contents to 易签宝 guide details.
- Added an optional local PIN lock for 易签宝 (hashed on-device PIN, no upload;
  convenience lock only, not encryption).
- Service worker cache bumped to `yqbao-v16`.

## v0.5.42 — 2026-12-26

- Added `/yqbao/privacy.html`: bilingual privacy policy for 易签宝 / Yiqianbao,
  included in the built site and App Store privacy-policy URL.
- Added mainland China embassy/consulate and visa application centre address
  cards for 21 visa guides: detailed offices for US, Canada, UK, EU main
  destinations, Australia, New Zealand, Japan and South Korea, plus Beijing
  embassy addresses for the remaining 13 online/e-visa guides. Addresses are
  rendered in the visa guides and 易签宝, and included in search/export output.
- Service worker cache bumped to `yqbao-v15`.

## v0.5.41 — 2026-12-24

- Added `/visa/status.html`: local-only application status and appointment
  tracker with 8 stages, appointment/submission/deadline/decision dates,
  passport status, notes, overview list, next-step guidance and `.ics` calendar
  export via `timeline-ics.js`; data stays in `twifa.appstatus.v1`.
- Integrated application status into `/visa/prepare.html` (overview card, step
  card, next-step suggestion); entry links added in `/visa/` and 易签宝 More;
  docs/tests updated; service worker bumped to `yqbao-v14`.

## v0.5.40 — 2026-12-24

- Added `/visa/letters.html`: local-only travel itinerary, visa cover letter and
  employment/leave certificate templates with profile prefill, day-line
  generation from travel dates, copy/txt/Markdown export, print/PDF and clear.
- Added `/visa/prepare.html`: local-only visa preparation center that reads
  existing browser records (profile, checklist, timeline, interview notes and
  letter draft) for the selected destination and shows overview metrics,
  preparation steps, next-step suggestions and printable/exportable summaries.
- Entry links added in `/visa/`, `/visa/form.html` and 易签宝 More; assembly,
  live checks, docs and tests updated; 易签宝 service worker bumped to
  `yqbao-v13`.

## v0.5.38 — 2026-12-24

- Added `/visa/interview.html`: local-only interview/submission Q&A prep for
  8 developed destinations with destination/purpose filtering, 25 bilingual
  questions, focus points and truthful response frameworks, local answer notes
  and ready ticks (`twifa.interview.v1`), copy/export/print and clear.
- Entry links added in `/visa/`, `/visa/form.html` and 易签宝 More; assembly,
  live checks, docs and tests updated; 易签宝 service worker bumped to
  `yqbao-v11`.

## v0.5.37 — 2026-12-24

- Added a local TD3 passport MRZ parser to `/visa/form.html`: paste two
  44-character lines, validate check digits, preview parsed fields and confirm
  before applying them to the local profile/form reference. Includes alpha-3
  nationality mapping, bilingual labels and invalid-input protection.

## v0.5.36 — 2026-12-24

- Added `/visa/scan.html`: a local-only document scanner/collator for choosing
  or capturing images, reordering, rotating 90°, cycling trims, choosing
  compression quality and PDF page size, and exporting a merged multi-page PDF
  or JPEGs. Images stay in page memory and are never uploaded.
- Entry links added in `/visa/` and 易签宝 More; live/assembly checks, docs and
  tests updated; 易签宝 service worker cache bumped to `yqbao-v10`.

## v0.5.35 — 2026-12-24

- Added `/visa/form.html`: a local-only profile card, per-destination form
  reference for 8 developed destinations (US, Canada, UK, EU Schengen,
  Australia, New Zealand, Japan, South Korea) and consistency check. Data stays
  in browser `localStorage` (`twifa.profile.v1`), never uploaded.
- Supports copy single/all fields, `.txt`/Markdown export, print/PDF, local
  JSON export/import and clear; entry links added in `/visa/` and 易签宝 More.
- Updated assemble/live checks, docs and tests; bumped 易签宝 service worker
  cache to `yqbao-v9`.

## v0.5.34 — 2026-12-24

- Added verified official website links for all **32** US trade-show /
  conference visa support-letter entries (30 unique sites), rendered as
  `官网 ↗` / `Website ↗` on invitation cards in `/visa/` and 易签宝.
- Included invitation-letter URLs in the weekly link checker, updated docs and
  tests, and bumped the 易签宝 service worker cache to `yqbao-v8`.

## v0.5.33 — 2026-12-24

- Added structured **Deep service** strategy/evidence sections to 8 developed
  destination guides (`us`, `ca`, `uk`, `eu`, `au`, `nz`, `jp`, `kr`), each with
  4 bilingual preparation sections and reminders; rendered in `/visa/` (with
  TOC and cross-guide search indexing) and 易签宝.
- Expanded the US **trade-show / conference visa support letter** data with the
  2027 CSV details: 7 groups / 32 events (18 new unique events including
  NVIDIA GTC, AI & Big Data Expo, AI DevWorld, ACM CHI, IEEE ICC, SXSW, AWS
  re:Invent and more), with **22 entries** showing visa-letter status, how to
  apply and suggested lead time.
- Synced docs/tests and bumped the 易签宝 service worker cache to `yqbao-v7`.

## v0.5.32 — 2026-12-24

- Added three bilingual visa guides: **Maldives** (`mv`), **Nepal** (`np`) and
  **Laos** (`la`), bringing the total to 23 guides. They cover tourism/visits,
  e-Visa/visa on arrival/IMUGA, study, work and family residence, documents,
  fees/timing notes, after-arrival rules, FAQ and appointment guidance with
  official portals.
- Synced landing, `/visa/` and 易签宝 descriptions, added fallback tags/flags,
  updated docs/tests and bumped the 易签宝 service worker cache to `yqbao-v5`.

## v0.5.31 — 2026-12-24

- Improved 易签宝 PWA install/update/offline experience: captures
  `beforeinstallprompt` for an Install button in More, handles
  `appinstalled`/standalone mode, shows iOS Share → Add to Home Screen hints
  and a generic browser-menu hint.
- Added Service Worker update detection (`waiting`/`updatefound`/
  `controllerchange`) with a “new version ready — refresh now” banner that
  preserves local records, plus online/offline notices via `#pwa-notices`;
  docs and tests updated.

## v0.5.30 — 2026-12-24

- Added three practical bilingual sections to the US guide:
  **Administrative Processing (221(g))** with process, technical-background
  notes, timing/outcomes, invitation-letter distinction, practical tips and
  two sample AI-conference answers; **common legitimate B1/B2 purposes** with
  reminders; and a **student leave approval letter** template (English +
  Chinese reference) with tips.
- Rendered and indexed in `/visa/` and 易签宝; schema docs, print styles and
  tests updated.

## v0.5.29 — 2026-12-24

- Added a bilingual **trade-show / conference visa support letter** section to
  the US guide: 4 groups and 14 events (CES, NAMM Show, Display Week, ISA Sign
  Expo, IBS/KBIS, AHR Expo, AAPEX, Seafood Expo North America, Sweets & Snacks
  Expo, Global Pet Expo, Hardlines Supplier Event, OTC, BIO, EASA) with venue,
  dates, notes and 4 reminders about legal requirements, approval guarantees,
  official-page changes, registration confirmations and group agents.
- Rendered as grouped cards in `/visa/` and 易签宝, indexed by cross-guide
  search; invitation schema docs, print styles and tests updated.

## v0.5.28 — 2026-12-24

- Added visa guide comparison to 易签宝: compare checkboxes on Guides cards
  (max 3), a selection bar, `#compare/ca,uk` hash deep links, a mobile-friendly
  horizontally scrollable comparison table (summary, tags, update date,
  official links, types, steps, documents, fees/timing, planning links and QS
  university reference), per-column remove controls, clipboard summary copy and
  a link to the full `/visa/?compare=...` view.
- Updated 易签宝 documentation, root README and tests.

## v0.5.27 — 2026-12-24

- Added a **preparation progress and countdown overview** to 易签宝: the home
  tab shows active application count, average checklist completion, an overall
  progress bar and nearest target-date countdown; **My apps** cards are sorted
  by upcoming target date and show checklist progress/next document,
  target-date countdown, next timeline milestone and update dates.
- Uses only existing local storage keys; localized zh/en labels, styles,
  README and tests updated.

## v0.5.26 — 2026-12-24

- Added **Turkey, Cambodia and Sri Lanka** bilingual visa guides (20 guides
  total), each with official links, eligibility, visa types, steps, documents,
  fees/timing notes, after-arrival guidance, FAQ, notes and appointment
  guidance; tagged visit/study/work/family for filters, search, comparison,
  update dates and 易签宝.
- Landing/app counts now reflect 20 guides; landing, visa/yqbao docs and
  English/zh-Hans READMEs list the new destinations; 易签宝 gains flag/tag
  fallbacks and updated meta/manifest counts.

## v0.5.25 — 2026-12-24

- Added local `.ics` calendar export for visa guide timelines and 易签宝:
  RFC 5545 all-day events with stable UIDs, text escaping/75-byte folding,
  step descriptions, official links and localized filenames.
- Shared `visa/timeline-ics.js` helper wired into both pages; export buttons
  are disabled without a target date; 易签宝 service-worker cache bumped to
  `yqbao-v4` with the helper precached; docs, live check and tests updated.

## v0.5.24 — 2026-12-24

- Added local-only JSON backup/restore shared by the visa guides and 易签宝:
  `twifa-local-backup` v1 covers checklists, timelines, saved applications and
  optional language preference, with validation/normalization, preview counts,
  merge or replace import and localized status.
- Visa sidebar and 易签宝 More tab now export/import backups; fixed duplicate
  More-tab re-renders; 易签宝 service-worker cache bumped to `yqbao-v3` with
  `local-backup.js` precached; docs, live check and tests updated.

## v0.5.23 — 2026-12-24

- Added local-only side-by-side comparison for 2–3 visa guides: compare
  checkboxes in the sidebar list and search results, a selection tray, an
  11-row comparison table (summary, tags, updated date, official links, visa
  types, steps, documents, fees/timing, planning links and QS universities),
  per-column remove/clear, copy summary and print/PDF output.
- Comparison is URL-addressable via `?compare=ca,uk` (max 3, invalid/duplicate
  ids ignored) and combines with `tag`, `q`, `guide` and `lang`; updated
  mobile/print styles, documentation and tests.

## v0.5.22 — 2026-12-24

- Added **Indonesia, Vietnam and Philippines** bilingual visa guides (17 guides
  total), each with official links, eligibility, visa types, steps, documents,
  fees/timing notes, after-arrival guidance, FAQ, notes and appointment
  guidance; tagged visit/study/work/family for filters, search, landing links
  and 易签宝.
- Landing visa/app counts now derive from the guide data dynamically; new
  destinations listed across landing, visa and translated READMEs.
- 易签宝 gains new flag/tag fallbacks and bumps its service-worker cache to
  `yqbao-v2` so installed PWAs refresh cached guide data; tests updated.

## v0.5.21 — 2026-12-24

- Added structured link-check reporting to `tools/check_links.py`: `--json`
  full reports, `--history` compact entries (last 26 runs, deduplicated and
  pruned) and `--summary` Markdown output for GitHub job summaries.
- Added `tools/link_check_issue.py` to create or update a single
  `Link check: dead official links` issue when 404/410 links appear and close
  it automatically once they recover.
- The weekly Link check workflow now restores/saves history via Actions cache,
  writes the summary, uploads a 90-day report artifact and syncs the issue
  while still failing the run when dead links are found; docs/tests updated.

## v0.5.20 — 2026-12-24

- Added visa guide review dates to homepage region cards and the visa card's
  “last updated” line, world overview legend cards/selection/tooltips, and
  易签宝 destination cards; region-page visa links include the date in their
  title.
- Dates are derived from `guides.json` `updated_*` stamps; the world overview
  loads guides optionally so the map still works if unavailable. Added the
  shared favicon to the world overview and updated docs/tests.

## v0.5.19 — 2026-12-24

- Added purpose/audience quick filters to the visa guide page: **All, Visit,
  Study, Work, Family, Skilled migration and Exit documents**, backed by
  `tags` on all 14 guides. Filters combine with the region filter and
  cross-guide search, and tags are shown on guide cards and details.
- Added `?tag=` deep links (`/visa/?tag=study`, etc.) with URL sync preserving
  `q`, `guide` and `lang`; landing page quick filters and planning self-check
  links now open tag-filtered views.
- 易签宝 now consumes the same `guide.tags` data; added a shared favicon on
  visa pages and updated documentation and tests.

## v0.5.18 — 2026-12-24

- Added **易签宝 (Yiqianbao)**, an installable mobile-first local-first visa
  assistant PWA at `/yqbao/`: Home, Guides, My apps, Plan and More tabs;
  search and purpose filters across all 14 guides; guide details with official
  links, visa types, document checklist, backward timeline, steps, FAQ and QS
  university reference; planning pathways with graduate routes.
- Reuses `visa/data/{guides,plan,universities}.json` and the existing local
  storage keys (`twifa.checklist.v1.*`, `twifa.timeline.v1.*`) plus
  `yqbao.my.v1`; no account, no uploads, local clear-data action and
  privacy/disclaimer notes.
- Added PWA manifest and `yqbao-v1` service worker caching the app shell and
  visa data with offline fallback; landing page app card/nav/favicon; site
  assembly, source archive, site/live checks and tests cover `/yqbao/`.

## v0.5.17 — 2026-12-23

- Added six public US visa reference PDFs under `visa/files/us/` and linked
  them in the US guide's further reading: I-765 form/instructions/worksheet,
  Chinese DS-160 barcode-change instructions and two EducationUSA guides.
- Added official source links (`source_url` + bilingual labels) next to all US
  PDF chips, covering VisitTheUSA, USCIS, USTravelDocs and EducationUSA; these
  URLs are included in the weekly link checker.
- Excluded the new PDFs from the source archive while keeping them in the
  assembled site; personal documents remain out of the repository.

## v0.5.16 — 2026-12-23

- Added localized visa quick-search forms to the landing page top bar and
  world overview header; submitting opens `/visa/?q=...`.
- The visa guide page prefills search from `?q=` and keeps the query in the
  URL while searching; placeholder/aria labels follow the chosen language.
- Updated styles, tests and documentation.

## v0.5.15 — 2026-12-23

- Added three standalone bilingual guides: **Malaysia**, **Thailand** and
  **UAE** (14 guides total), each with official links, eligibility, types,
  steps, documents, fees/timing notes, after-arrival notes, FAQ and
  consular/appointment guidance.
- Malaysia shows Universiti Malaya via the QS snapshot; Thailand/UAE hide the
  region map, planning CTA and university sections. New guides are included in
  search, TOC, checklists/timeline/exports and weekly link checking.
- Updated landing guide count (14), READMEs and tests.

## v0.5.14 — 2026-12-23

- Added **Copy summary**, **Export .txt / Markdown / HTML** and **Print result**
  actions to the planning self-check form; exports include selected answers,
  pathways, matched/verify items, graduate routes, comparison destinations,
  official links and disclaimer.
- Added a print-only result summary via `@media print` and clipboard fallback;
  all results remain local and nothing is uploaded.
- Updated READMEs, visa documentation and tests.

## v0.5.13 — 2026-12-23

- Added a **Consular districts and appointments / 领区与预约提示** section to
  all 11 visa guides with bilingual district/location, appointment/submission
  and caution notes plus official link chips.
- Included appointment guidance in cross-guide search, TOC, print and export
  views; updated schema tests and documentation.

## v0.5.12 — 2026-12-23

- Added a **Chinese passport and exit-entry documents** guide (11th guide):
  ordinary passports, Hong Kong/Macao/Taiwan permits and endorsements,
  renewal/replacement, fees/timing notes, after-travel and lost-passport steps,
  FAQ, and official links (National Immigration Administration, National
  Government Service Platform, China Consular Service).
- Standalone guide hides region map, planning CTA and QS universities; it is
  included in cross-guide search, TOC, checklists, timeline and exports.
- Updated landing guide count (11), READMEs and tests.

## v0.5.11 — 2026-12-23

- Added five more Schengen destination portal groups to the EU guide:
  Austria, Czechia, Hungary, Poland and Denmark, with official mission/ministry
  and VFS centre links plus bilingual notes (EU guide now has 15 portal groups).
- Included all new links in the weekly link checker.

## v0.5.10 — 2026-12-23

- Added generated **On this page / 本页目录** anchor navigation to every visa
  guide.
- Added sidebar cross-guide search with highlighted snippets, no-results state
  and region filter; results jump directly to the matching guide.
- Added **Export Markdown** and standalone **Export HTML** checklist exports
  (alongside txt/print), including ticked documents, timeline, official links
  and disclaimer.
- Updated READMEs, visa documentation, styles and tests.

## v0.5.9 — 2026-12-23

- Added post-study work and long-term residence routes (`graduate_routes`) for
  all 10 planning destinations: post-study work permit → skilled work → long-term
  or permanent residence, with bilingual notes and official links.
- Planning results show the graduate route card for the `study` and `work`
  goals, linking each step to official pages and the region's visa guide.
- Extended the weekly link check to cover graduate-route URLs, and updated
  READMEs, visa documentation, tests and screenshots.

## v0.5.8 — 2026-12-23

- Added `tools/check_links.py` and the weekly **Link check** GitHub Actions
  workflow (Monday 06:30 UTC + manual dispatch): checks official links in
  `visa/data/guides.json` (including Schengen country portals) and
  `visa/data/plan.json`, fails on dead links (404/410), reports bot-protection
  and timeout warnings, and fixed the dead Japan Shanghai consulate URL found by
  the checker.
- Added **Main destination-country portals / 主要目的国官方入口** to the EU
  Schengen guide: France, Germany, Italy, Spain, Netherlands, Switzerland,
  Belgium, Portugal, Greece and a Nordic sample group, each with official links
  and bilingual notes.
- Updated visa documentation, tests and screenshots.

## v0.5.7 — 2026-12-23

- Added an **Application timeline / 办理时间线** panel to every visa guide:
  choose a planned travel date and lead time to lay the guide steps backwards
  as a local example schedule (saved only in the browser).
- Added **Print / Save PDF** and **Export checklist (.txt)** actions to the
  document checklist; exports include ticked documents, the timeline (if set),
  official links and the disclaimer, with print-specific styles.
- Updated README descriptions, visa documentation, tests and the guide
  screenshot.

## v0.5.6 — 2026-12-23

- Deepened every regional visa guide with eligibility, fees, processing time,
  after-arrival and FAQ sections in Chinese and English; fee/timing notes stay
  general and link to official sources.
- Document checklists are now tickable and persisted locally in the browser;
  planning results support deep links (`?region=&goal=`) and a comparison strip
  of other destinations for the same goal.
- Added EU Schengen to the planning self-check (10 destinations × 4 goals).
- Visa guides now show QS top-100 universities in their region (including Hong
  Kong and Singapore) and link to the region-prefilled planning self-check.
- Updated screenshots, READMEs and visa documentation; release tooling emits
  split site/source/PDF artifacts.

## v0.5.5 — 2026-12-22

- Added top-bar links from every regional map back to the world overview and
  home page, with Chinese/English labels; made the site-navigation buttons
  icon-only on narrower desktops so Universities/Almanac stay on screen.
- Added bilingual Hong Kong and Singapore visa guides (10 guides in total) and
  linked Hong Kong/Singapore planning results to their guides.
- Added a **Universities / 大学** top-bar entry and Almanac page to every public
  regional map, listing the region's universities in the QS World University
  Rankings 2027 global top 100 (rank, city, country, official QS link).
  Committed the canonical snapshot at `universities/data/qs-2027-top100.json`
  and `tools/build_universities.py`.
- Bumped the regional service-worker cache to `twifa-v4` so returning visitors
  receive the new pages and data instead of stale cached assets.
- Updated READMEs, data contracts, site checks, tests and screenshots.
- Split release attachments into `theworldisflatagain-site.zip` (site, without
  the large PDF), `theworldisflatagain-source.zip` (source) and `VisitTheUSA.pdf`
  instead of one ~120 MB bundle.

## v0.5.4 — 2026-12-22

- Added a top-right navigation bar and Chinese/English language toggle to the
  landing page (world overview, visa guides, planning self-check links).
- Excluded the duplicate `VisitTheUSA.pdf` from the source archive so the
  release bundle carries the PDF only once in the assembled site; the bundle
  shrinks from ~184 MB to ~120 MB.

## v0.5.3 — 2026-12-22

- Expanded the study/migration planning self-check to New Zealand, Japan,
  South Korea, the United States, Hong Kong and Singapore (9 regions × 4 goals).

## v0.5.2 — 2026-12-22

- Added `VisitTheUSA.pdf` under `visa/files/` and an **Further reading** link
  in the US visa guide; assemble `visa/files/` with the site.
- Root `README.md` is now Simplified Chinese (default) with a top switcher for
  Chinese, English, Japanese and French; the full English README moved to
  `docs/i18n/README.en.md`.

## v0.5.1 — 2026-12-22

- Added `/visa/plan.html`: a local-only information self-check for study, work,
  skilled-migration and family pathways in Canada, Australia and the UK, using
  age, education, language, experience and budget. Answers stay in the browser;
  results point to official pages and are not eligibility or legal advice.
- Added the planning self-check link to the visa guide page and all READMEs.

## v0.5.0 — 2026-12-21

Visa-region layout, Winkel Tripel world map, visa guides and the project slogan.

### Visa-region layout

- Reorganised the regional sites around mainland Chinese visa categories:
  `us`, `ca`, `uk`, `eu` (Schengen), `eur` (Other Europe), `au`, `nz`, `pac`
  (Pacific Islands), `jp`, `kr`, and mainland `china`.
- `hkmotw` (Taiwan, Hong Kong & Macao) is a paused, non-public category shown
  in the world overview with no site link.
- Added `tools/split_region.py` to subset the former regional datasets;
  removed the superseded `na`, `anz` and `jpkr` sites.
- Updated world region labels, colours, live checks, READMEs and tests.

### World overview

- Switched the projection from Equal Earth to Winkel Tripel, reducing
  high-latitude distortion while keeping the 1000×520 viewBox.
- World counts: 175 countries, 20 regions, 2 `other` (Greenland, North Korea).

### Visa guides

- New `/visa/` page with 8 bilingual guides: United States, Canada, United
  Kingdom, EU Schengen, Australia, New Zealand, Japan and South Korea.
- Each guide has official links, common categories, steps, document checklist,
  notes, review date and a clear disclaimer.
- Landing-page card, world-overview link, and top-bar links from every regional
  map (direct deep links where a guide exists).
- Site/package/live checks and schema tests cover the new page.

### Other

- Added the project slogan: "Linking The People All of The World Together Again!"
  to READMEs, landing page and world overview.
- Service-worker cache is `twifa-v3`.
- 248 tests and 113 subtests pass; `check_site` reports 23 pages, 21 sites.

## v0.4.2 — 2026-12-13

Translate the regional Almanac and use region wording.

- The Almanac prose for About this map, Yields, Regions, Terrain, Lenses,
  Resources and Sources is now translated; dynamic grid sizes, region totals
  and lens methodology go through translation rules.
- The lens scale line, resource "value in"/"Source:" labels, shared resource
  types and terrain table names are translated.
- Regional search is "Search cities & regions"; state wording in labels and
  rank rules is now "region" / 地区.
- Fixed the doubled "GDP (GDP)" yield label.
- Service-worker cache is `twifa-v2`, so existing visitors get the new UI on
  reload.
- 240 tests and 113 subtests pass; `check_site` reports 18 pages, 16 sites.

## v0.4.1 — 2026-12-13

Make the Almanac describe any region, not the United States.

- The shared Almanac intro is now region-neutral, and its build paragraph reads
  the hex grid from each region's data instead of naming the lower 48 and 117×90.
- The brand title and canvas ARIA label are filled from `region.json` (for
  example "Hex map of United Kingdom"); the runtime label follows the brand.
- Fixed the Chinese dictionary mapping `"United States"` to `"中国"` and the
  `Share` label translating as `占比` inside the Almanac.
- National comparison rows and the Economy advisor say "Overall" and "regions";
  the Almanac page is "Regions" rather than "States".
- Added a regression test over the shared engine and every region override.
- 237 tests and 113 subtests pass; the assembled site passes `check_site`.

## v0.4.0 — 2026-12-12

World overview v2.

- Zoom and pan: wheel, drag, pinch, double-click, and +/−/reset buttons, clamped
  to the map bounds.
- Search all 175 countries and 15 regions in Chinese or English; keyboard
  navigation; selecting a result zooms to the country, highlights it, and offers
  a link to its regional site.
- Hover or focus a legend entry to highlight that region and dim the rest.
- Mobile gestures and compact search/zoom controls; accessible listbox/options,
  labels, and a live selection status.
- Refreshed screenshots and README/world documentation. No `world/data` changes.

## v0.3.1 — 2026-12-12

Fix Chinese state names in the extended regional sites.

- `anz`, `na`, `lac` and `me` now iterate countries in a deterministic order;
  rebuilds no longer reorder states while the Chinese name list stays positional.
- State records carry their ISO3 country; the Chinese names are regenerated from
  Natural Earth 1:10m admin-1 `name_zh`, with aliases for official-name variants.
- Added a regression test for known state pairs (New South Wales, California,
  La Paz, Tehran) and for complete Chinese names in these four regions.
- 236 tests pass.

## v0.3.0 — 2026-12-12

World overview, full country coverage, mobile performance, and the China official-basemap
view.

### World overview

- New `/world/` page: 175 countries and all 15 regional visualizers on one Equal Earth map,
  built by `tools/build_world.py` from Natural Earth 1:110m. Every mapped country now links
  to a regional site; there are no gray “no regional map” entries.
- Added a Mongolia region (`mng`, 22 first-level units) and North Korea to `jpkr`
  (now 75 first-level units; labelled external population/GDP estimates).
- Covered the remaining small countries and territories in neighbouring sites: Armenia,
  Azerbaijan, Georgia and Northern Cyprus in `me`; Fiji, New Caledonia, Papua New Guinea,
  Solomon Islands and Vanuatu in `anz`; Greenland in `na`; and the Falkland Islands in
  `lac`, using Natural Earth 1:10m admin-1 first-level units with Chinese names.

### Mobile and performance

- Service-worker caching for data, scripts, styles and images, with
  stale-while-revalidate and offline fallback.
- Loading spinner, a 15-second slow-load hint, and a bilingual retry panel.
- Phone language toggle now sits next to the search box; the phone lens dock scrolls
  horizontally instead of clipping.

### China

- New `/china/official/` compliance-oriented view: official 天地图 basemap and labels only,
  with no custom boundaries or project geometry. The browser key is injected at build time
  from the `TIANDITU_KEY` secret; without it the page shows setup instructions.
- Added the `compliance` switch that swaps the prototype banner for a 审图号 notice and
  refuses a half-configured notice. It remains off for the prototype.

### Data and docs

- 235 tests pass; the Pages workflow builds 15 regional sites, `/world/` and the China
  official page.
- README and 10 translated READMEs cover the new regions and the world overview;
  `NOTICE.md` records the new sources, estimates and the disputed-territory caveat.
- Includes the v0.2.1 Almanac and nation-description English work.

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

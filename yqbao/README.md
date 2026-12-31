# 易签宝 · Visa Assistant / Yiqianbao

A mobile-first, local-first visa assistant PWA at `/yqbao/`, reusing the existing visa
guide data (`visa/data/guides.json`, `visa/data/plan.json` and
`visa/data/universities.json`). It has no build step and no backend.

## Features

- Five bottom tabs: **Home**, **Guides**, **My apps**, **Plan**, **More**.
- **More** links to the `/visa/` local profile card & form reference tool, the
  local document scanner/PDF merge tool, interview/submission Q&A prep,
  itinerary/cover/employment letter templates, the visa preparation center,
  the application status/appointment tracker and the full planning check.
- **Home / Guides**: quick search and purpose chips (visit, study, work, family,
  skilled/talent, exit documents) over all 23 guides, using the `tags` field in
  `guides.json`; destination cards show the guide review date and link by hash
  to `#guide/<id>`.
- **Home start wizard**: choose purpose → destination → optional target date;
  it opens the guide, adds it to **My apps** and pre-fills the timeline date.
- **Compare**: Guides cards include a compare checkbox (up to 3) with a
  selection bar; 2–3 guides open a horizontally scrollable comparison table at
  `#compare/ca,uk` (summary, tags, update date, official links, types, steps,
  documents, fees/timing, planning and QS university reference), with remove
  controls, clipboard copy and a link to `/visa/?compare=...`.
- **Guide detail**: summary, official links, visa types, document checklist with local
  persistence, backward timeline planner (with local `.ics` calendar export), application steps, QS university reference,
  FAQ, and a link to the full `/visa/?guide=<id>` guide. Developed-destination guides
  (`us`, `ca`, `uk`, `eu`, `au`, `nz`, `jp`, `kr`) also show the structured **Deep
  service** strategy/evidence sections and reminders. Guides with a planning region
  can jump straight to the Plan tab.
- **Home overview**: when local records exist, shows active application count,
  average checklist completion and the nearest target date/countdown.
- **My apps**: collects pinned guides plus guides with local checklist or timeline
  progress, sorted by upcoming target date; each card shows a checklist progress
  bar, next unchecked document, target-date countdown and next timeline
  milestone.
- **Plan**: destination + goal picker over `plan.json`, showing pathway cards,
  things to verify, official links and post-study transition steps; links to the full
  `/visa/plan.html?region=&goal=` self-check.
- **More**: links to the full visa module, planning page, world map, site home and the
  GitHub repository; privacy/disclaimer notes; local-data summary, JSON backup
  export/import (merge or replace) and a clear button.

## Local-only data

Nothing is uploaded. The app never asks for registration and has no personal-document
upload path. It stores progress in `localStorage` under the same keys used by `/visa/`
so checklists and timelines are shared within the same origin:

- `twifa.checklist.v1.<guide-id>` — checked document indexes
- `twifa.timeline.v1.<guide-id>` — `{date, lead}` target date and lead weeks
- `yqbao.my.v1` — pinned guide ids
- `usaciv.lang` — shared language preference (`zh` / `en`)

Backups use the shared `visa/local-backup.js` helper and JSON format
`twifa-local-backup` version 1 (`checklists`, `timelines`, `my`, optional
`lang`, plus new-tool sections `profile`, `interview`, `letters`, `appstatus`).
Export/import stays in the browser; imports are validated and can be merged with
(existing fields win, missing fields filled) or used to replace existing
records.

## PWA and offline

- **Install**: captures `beforeinstallprompt` and offers **Install Yiqianbao** in
  More; standalone mode reports already installed, and iOS Safari shows the
  Share → Add to Home Screen hint. `appinstalled` updates the state.
- **Updates**: Service Worker `updatefound` / `controllerchange` show a
  “New version is ready — Refresh now” notice; refresh keeps local records.
- **Offline**: an online/offline notice explains that cached guides and local
  records remain available while offline.
- `manifest.webmanifest` — installable standalone app, `start_url: "./"`,
  `scope: "./"`, 192/512 icons under `icons/`.
- `sw.js` — cache `yqbao-v17`: app shell plus `../visa/local-backup.js`, `../visa/timeline-ics.js` and `../visa/data/{guides,plan,universities}.json`.
  Serves cached responses first with a background network refresh, and falls back to the
  cached shell for offline navigation.
- Register the service worker over HTTPS or localhost; GitHub Pages serves it over HTTPS.

## Files

```
yqbao/
  index.html
  app.css
  app.js
  manifest.webmanifest
  sw.js
  icons/icon-192.png
  icons/icon-512.png
```

`pipeline/site.py` copies these files to `_site/yqbao/` via `assemble_yqbao`; the landing
page links to `./yqbao/`. The data files stay in `/visa/data/` and are fetched relative to
the app (`../visa/data/...`), so updating a guide or plan updates both pages.

## Disclaimer

The app organizes general rules and official links only. It is not legal or licensed
immigration advice, does not guarantee visa outcomes, and is not an official government
service. Always follow the latest official guidance.

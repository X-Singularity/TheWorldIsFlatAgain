[Alle Sprachen / All languages](README.md) · [English README](README.en.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**Die echte Welt als Strategiespiel.**

Eine Sammlung statischer Visualisierungen (keine Spiele), die echte Länder und Regionen wie eine
rundenbasierte 4X-Karte zeichnen: gemaltes Hexgelände aus Höhe und Landbedeckung, Städte mit
Ertragsbannern, Ressourcen, Infrastruktur, Linsen, Stadtansicht und ein Beraterrat. Jede Zahl
lässt sich im integrierten **Almanach** auf eine öffentliche Quelle zurückführen.

Eine gemeinsame Browser-Engine, eine Python-Pipeline pro Region. Der Browser besteht aus reinen
ES Modules und Canvas 2D — kein Framework, kein npm, kein Build-Schritt. Die Daten werden von
Python-Pipelines aufgebaut, die aus öffentlichen Quellen herunterladen und das Geladene cachen.

**Live:** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — aus `main` über den
mitgelieferten GitHub-Pages-Workflow bereitgestellt.

> **China wird als Prototyp bereitgestellt.** Die erzeugten Kartendaten sind versioniert und werden
> ausgeliefert, enthalten aber Präfekturgeometrie von Aliyun DataV (nur für lokale Prototypen
> lizenziert) und wurden nicht kartografisch geprüft (审图号); die Grenzen entsprechen nicht der
> offiziellen Darstellung. Behandle es als technische Demo, nicht als offizielle Karte. Siehe
> [`NOTICE.md`](../../NOTICE.md).

> Dies ist eine Übersetzung der englischen README. Bei Abweichungen ist die englische Fassung
> maßgeblich.


**Weltübersicht:** [Karte öffnen](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) — 175 Länder und die 20 Regional-Visualisierungen auf einer Winkel-Tripel-Karte. Quelle: [`world/`](../../world/); neu bauen mit `uv run python tools/build_world.py`.

**Visumleitfäden:** [Leitfäden öffnen](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) — offizielle Portale, häufige Kategorien, Schritte, Dokumentenlisten und Hinweise nach Visumregion für Einwohner des chinesischen Festlands (MVP: USA, Kanada, Großbritannien, EU-Schengen, Australien, Neuseeland, Japan, Südkorea). Quelle: [`visa/`](../../visa/).

Der USA-Leitfaden enthält außerdem die [VisitTheUSA-PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf) unter „Weiterführende Informationen“.

**Planungs-Selbstcheck:** [Selbstcheck öffnen](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) — lokale Informationsfilterung im Browser für Studium, Arbeit, Fachkräftemigration und Familiennachzug in Kanada, Australien, Großbritannien, Neuseeland, Japan, Südkorea und den USA, Hongkong und Singapur nach Alter, Bildung, Sprache, Erfahrung und Budget; keine Eignungsprüfung oder Rechtsberatung, Antworten werden nicht hochgeladen.

**Neueste Version:** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.5.x: Weltübersicht, 175 Länder, Mobile-Optimierung und die offizielle 天地图-China-Basiskarte. Das Release enthält Site und Quellcode als ZIP.

## Regionen

| id | Region | Status | Seite |
|---|---|---|---|
| `us` | Vereinigte Staaten | öffentlich | aus `pipeline/` → `web/` gebaut |
| `ca` | Canada | public | `regions/ca/` |
| `uk` | Vereinigtes Königreich | öffentlich | `regions/uk/` |
| `eu` | Schengen Area (EU Schengen visa) | public | `regions/eu/` |
| `eur` | Other Europe (non-Schengen) | public | `regions/eur/` |
| `au` | Australia | public | `regions/au/` |
| `nz` | New Zealand | public | `regions/nz/` |
| `pac` | Pacific Islands | public | `regions/pac/` |
| `jp` | Japan | public | `regions/jp/` |
| `kr` | South Korea | public | `regions/kr/` |
| `hkmotw` | Taiwan, Hong Kong & Macao (paused) | paused | — |
| `china` | China | öffentlich (Prototyp) | `regions/china/` |
| `lac` | Lateinamerika & Karibik (inkl. Falklandinseln) | öffentlich | `regions/lac/` |
| `me` | Naher Osten & Kaukasus | öffentlich | `regions/me/` |
| `afr` | Afrika (54 Länder, 774 Regionen) | öffentlich | `regions/afr/` |
| `sas` | Südasien (8 Länder, 142 Regionen) | öffentlich | `regions/sas/` |
| `sea` | Südostasien (11 Länder, ASEAN plus Timor-Leste) | öffentlich | `regions/sea/` |
| `cas` | Zentralasien (5 Länder, 47 Regionen) | öffentlich | `regions/cas/` |
| `rus` | Russland, Belarus und Ukraine | öffentlich | `regions/rus/` |
| `mng` | Mongolei (22 Regionen) | öffentlich | `regions/mng/` |

## Schnellstart

Du brauchst [uv](https://docs.astral.sh/uv/); es holt ein passendes Python (3.11+).

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# Die USA-Seite (die versionierten Daten genügen):
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# Eine Startseite mit einem Unterpfad pro öffentlicher Region:
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` und jedes zusammengebaute `_site/<region>/` sind eigenständige statische Sites: lade sie
bei einem beliebigen statischen Hoster hoch, oder überlasse es dem mitgelieferten
GitHub-Pages-Workflow bei jedem Push auf `main`.

## Befehle

```bash
# USA-Pipeline (nur Standardbibliothek)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # Datenqualitäts-Gate; Exit 1 bei FAIL
uv run python -m pipeline serve                 # web/ ausliefern

# Regionale Pipelines (brauchen pandas/numpy/shapely/h3/pypinyin)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# Sites
uv run python -m pipeline site build            # alle öffentlichen Regionen → _site/
uv run python -m pipeline site build uk china   # benannte Regionen, zur lokalen Vorschau
uv run python -m pipeline site serve --port 8765
```

Beim Zusammenbau werden canonical / `og:url` / `og:image` jeder Seite aus `SITE_BASE_URL`
neu geschrieben (Standard: die Pages-Adresse dieses Repositories). Für einen Fork anpassen:

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## Aufbau

```
pipeline/            gemeinsame Engine + USA-Pipeline
  core/              gecachte Downloads, Projektion, Hexgitter, atomares JSON, Source-Basis
  sources/           ein Modul pro US-Datenquelle (fetch → interim)
  build/             Builder, die US-Daten aufs Hexgitter legen → web/data
  check.py           prüft web/data gegen docs/DATA_CONTRACTS.md
  region.py          Dispatcher für regions/*/-Skripte
  site.py            baut die gemeinsame Engine + jede Region in _site/ zusammen
web/                 die USA-Seite: Upstream-usaciv-Engine + US-Daten
engine/              gemeinsame Browser-Engine für die regionalen Seiten (ohne Daten)
regions/<id>/        eine Region: build/fetch-Skripte, web/data, web/overrides, README
docs/                DATA_CONTRACTS.md, Regionsnotizen
tests/               unittest-Suite nur mit Standardbibliothek
tools/               einmalige Import-/Hilfsskripte (zur Laufzeit ungenutzt)
.github/workflows/   GitHub-Pages-Build + Deployment
```

Die regionalen Seiten entstehen aus einer gemeinsamen `engine/`: Jede Region steuert nur ihr
erzeugtes `web/data/` und die vom Motor abweichenden Dateien bei (`web/overrides/`, etwa
`index.html`, `js/i18n.js`, `js/format.js`). So bleiben zehn JavaScript-Kopien aus dem
Repository.

Der Fluss ist immer **source → interim → builder → web/data**. Quellen wissen nichts von Hexen
oder UI; Builder legen ihre Ausgabe auf ein gemeinsames flächentreues Albers-Hexgitter; `check`
ist das Gate. Auf der Browserseite gibt es eine kleine App-API, auf der Stadtansicht, Berater und
Kartenebenen aufbauen — dieselbe API nutzen die regionalen Overrides. Siehe
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md).

## Daten neu bauen

Rohdownloads liegen im gemeinsamen Cache `data/raw/` (nicht versioniert). Die USA-Pipeline und
die regionalen Pipelines nutzen denselben Cache und dieselbe `sources → build`-Idee, auch wenn
die regionalen Skripte vorerst eigenständig sind (siehe
[`regions/README.md`](../../regions/README.md)).

```bash
uv run python -m pipeline all                                  # USA, ~500 MB Downloads
uv run --group regions python -m pipeline region all uk        # Vereinigtes Königreich
```

Das erzeugte JSON ist für jede öffentliche Region versioniert; ein frischer Clone kann daher
ohne Downloads ausliefern und deployen.

## Lizenzen

- **Code:** MIT. Siehe [`LICENSE`](../../LICENSE); Upstream-Hinweise und die usaciv-Lizenz
  stehen in [`NOTICE.md`](../../NOTICE.md) und [`LICENSES/`](../../LICENSES/).
- **Daten:** Lizenz des jeweiligen Herausgebers. Viele verlangen Namensnennung; manche
  Zusammenstellungen sind CC BY-SA. Die vollständige Tabelle steht in
  [`NOTICE.md`](../../NOTICE.md).
- **China:** als Prototyp bereitgestellt; keine Kartenprüfung, DataV-abgeleitete Geometrie auf
  Risiko der Maintainer. Siehe [`NOTICE.md`](../../NOTICE.md).

## Mitmachen

Setup, Datenregeln und PR-Erwartungen stehen in [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
([Deutsch](CONTRIBUTING.de.md)), der Regionsvertrag in
[`regions/README.md`](../../regions/README.md). Vor einem PR:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

Änderungen zu China müssen vor dem Deployment anhand von [`NOTICE.md`](../../NOTICE.md) geprüft werden.

## Danksagung

Basiert auf [**usaciv**](https://karpathy.ai/usaciv/) von Andrej Karpathy (MIT). Die regionalen
Pipelines entstanden aus einem lokalen `chinaciv`-Prototyp von XSingularity. Datenquellen sind
in [`NOTICE.md`](../../NOTICE.md) und im Almanach jeder Seite aufgeführt.

[Alle Sprachen / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# Mitmachen

Danke für die Hilfe. TheWorldIsFlatAgain ist eine Sammlung statischer Visualisierungen aus
öffentlichen Daten: Der Browser besteht aus reinen ES Modules und Canvas 2D, die Pipelines sind
in Python. Es gibt kein npm und keinen Browser-Build-Schritt.

> Dies ist eine Übersetzung der englischen CONTRIBUTING. Bei Abweichungen ist die englische
> Fassung maßgeblich.

## Einrichtung

Du brauchst [uv](https://docs.astral.sh/uv/); es holt ein passendes Python (3.11+).

```bash
uv sync                                  # Engine + USA-Pipeline: nur Standardbibliothek
uv run --group regions …                 # regionale Pipelines (pandas, numpy, shapely, h3, pypinyin, rasterio)
uv run --group regions --group landcover …   # optional: Landbedeckung herunterladen/neu abtasten
```

## Ausführen und testen

```bash
uv run python -m unittest discover -s tests   # 180+ Tests, Standardbibliothek
uv run python -m pipeline check               # Datenqualitäts-Gate der USA (Exit 1 bei FAIL)
uv run python -m pipeline serve               # die USA-Seite
uv run python -m pipeline site build          # alle öffentlichen Regionen → _site/
uv run python -m pipeline site serve          # Startseite + alle öffentlichen Regionen
```

## Datenregeln

- `data/raw/` ist ein gemeinsamer Download-Cache aller Regionen. **Niemals versionieren.** Um
  einen vorhandenen Cache ohne erneuten Download zu nutzen, einen Symlink anlegen:
  `ln -s /path/to/raw data/raw`.
- Öffentliche Regionen versionieren ihr erzeugtes `regions/<id>/web/data/*.json`.
- **China wird als Prototyp bereitgestellt.** Die erzeugten Daten sind versioniert. Vor Änderungen
  an Daten oder Deployment [`NOTICE.md`](../../NOTICE.md) lesen: Sie enthalten DataV-abgeleitete
  Geometrie und wurden nicht kartografisch geprüft.
- Die Namensnennung jeder Quelle im `NOTICE.md` der Seite und im integrierten Almanach
  beibehalten. CC-BY-Material braucht Namensnennung; CC-BY-SA-Zusammenstellungen bleiben
  share-alike. Code ist MIT; Daten nicht.
- Builds sollten deterministisch sein: Zweimal derselbe Cache muss identische Dateien ergeben.
  Ungeordnete set/dict-Iteration, die die Ausgabe ändert, vermeiden.

## Eine Region hinzufügen

Der Vertrag steht in [`regions/README.md`](../../regions/README.md). Kurz: `regions/<id>/`
anlegen, mit einem eigenständigen `build_<id>.py`, einer `region.json` (`site_title` und
`default_lang` bestimmen Seitentitel und UI-Sprache), erzeugten Daten unter `web/data/` und den
von der gemeinsamen Engine abweichenden Dateien unter `web/overrides/`. Dann:

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # lokale Vorschau, kein Deployment
uv run python -m unittest discover -s tests
```

## Pull Requests

- Ein Anliegen pro PR; eine neue Region kann ein PR sein.
- Tests und `site build` ausführen und bei sichtbaren Änderungen einen Screenshot beilegen.
- Die Standard-`SITE_BASE_URL` nicht ändern; Forks überschreiben sie beim Zusammenbau.
- Änderungen an Datenquellen oder Lizenzen ausdrücklich nennen.

Mit Code-Beiträgen stimmst du der Lizenzierung unter MIT zu; Datenbeiträge müssen die Lizenz
ihres Herausgebers behalten.

[Toutes les langues / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# Contribuer

Merci de votre aide. TheWorldIsFlatAgain est une famille de visualiseurs statiques construits à
partir de données publiques : le navigateur est en ES Modules et Canvas 2D purs, les pipelines
sont en Python. Il n'y a ni npm ni étape de build côté navigateur.

> Cette page est une traduction du CONTRIBUTING anglais. En cas de divergence, la version
> anglaise fait foi.

## Installation

Il faut [uv](https://docs.astral.sh/uv/) ; il récupère un Python adapté (3.11+).

```bash
uv sync                                  # moteur + pipeline des États-Unis : bibliothèque standard uniquement
uv run --group regions …                 # pipelines régionaux (pandas, numpy, shapely, h3, pypinyin, rasterio)
uv run --group regions --group landcover …   # optionnel : téléchargement/rééchantillonnage de l'occupation des sols
```

## Exécuter et tester

```bash
uv run python -m unittest discover -s tests   # 180+ tests, bibliothèque standard
uv run python -m pipeline check               # contrôle qualité des données US (sortie 1 si FAIL)
uv run python -m pipeline serve               # le site des États-Unis
uv run python -m pipeline site build          # toutes les régions publiques → _site/
uv run python -m pipeline site serve          # la page d'accueil + toutes les régions publiques
```

## Règles sur les données

- `data/raw/` est un cache de téléchargement partagé par toutes les régions. **Ne le versionnez
  jamais.** Pour réutiliser un cache existant sans retélécharger, créez un lien symbolique :
  `ln -s /path/to/raw data/raw`.
- Les régions publiques versionnent leur `regions/<id>/web/data/*.json` généré.
- **La Chine est déployée comme prototype.** Ses données générées sont versionnées. Avant de
  modifier les données ou le déploiement, lisez [`NOTICE.md`](../../NOTICE.md) : elles incluent une
  géométrie dérivée de DataV et n'ont pas été soumises à la revue cartographique.
- Conservez l'attribution de chaque source dans le `NOTICE.md` du site et dans l'Almanach
  intégré. Les contenus CC BY exigent une attribution ; les compilations CC BY-SA restent
  partagées sous la même licence. Le code est MIT ; les données ne le sont pas.
- Les builds doivent être déterministes : exécuter un constructeur deux fois sur le même cache
  doit produire des fichiers identiques. Évitez les itérations non ordonnées de set/dict qui
  changent la sortie.

## Ajouter une région

Voir [`regions/README.md`](../../regions/README.md) pour le contrat. En bref : créez
`regions/<id>/` avec un `build_<id>.py` autonome, un `region.json` (`site_title` et
`default_lang` déterminent le titre de la page et la langue de l'interface), les données générées
sous `web/data/`, et les fichiers qui diffèrent du moteur partagé sous `web/overrides/`. Puis :

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # aperçu local, pas de déploiement
uv run python -m unittest discover -s tests
```

## Pull requests

- Un sujet par PR ; une nouvelle région peut être une PR.
- Lancez les tests et `site build`, et joignez une capture d'écran pour les changements visibles.
- Ne modifiez pas le `SITE_BASE_URL` par défaut ; les forks le surchargent à l'assemblage.
- Signalez explicitement les changements de source de données ou de licence.

En contribuant du code, vous acceptez de le placer sous licence MIT ; les contributions de
données doivent conserver la licence de leur éditeur.

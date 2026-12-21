[Toutes les langues / All languages](README.md) · [English README](../../README.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**Le monde réel comme jeu de stratégie.**

Une famille de visualiseurs statiques (pas des jeux) qui dessinent de vrais pays et régions comme
une carte 4X au tour par tour : terrain hexagonal peint à partir de l'altitude et de l'occupation
des sols, villes avec bandeaux de rendement, ressources, infrastructures, lentilles, vue de ville
et conseil de conseillers. Chaque chiffre remonte à une source publique dans l'**Almanach**
intégré.

Un moteur de navigateur partagé, un pipeline Python par région. Le navigateur est en ES Modules
et Canvas 2D purs — aucun framework, aucun npm, aucune étape de build. Les données sont
construites par des pipelines Python qui téléchargent depuis des sources publiques et mettent en
cache ce qu'ils récupèrent.

**En ligne :** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — déployé depuis `main`
par le workflow GitHub Pages inclus.

> **La Chine est déployée comme prototype.** Ses données cartographiques générées sont versionnées
> et servies, mais elles intègrent la géométrie de préfectures d'Aliyun DataV (concédée aux
> prototypes locaux) et n'ont pas fait l'objet de la revue cartographique (审图号) ; les frontières
> ne suivent pas la représentation officielle. Traitez-la comme une démo technique, pas comme une
> carte officielle. Voir [`NOTICE.md`](../../NOTICE.md).

> Cette page est une traduction du README anglais. En cas de divergence, la version anglaise
> fait foi.


**Vue mondiale :** [ouvrir la carte](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) — 175 pays et les 15 visualiseurs régionaux sur une seule carte en projection équivalente. Source : [`world/`](../../world/) ; reconstruire avec `uv run python tools/build_world.py`.

**Dernière version :** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.4.x : vue mondiale, 175 pays, optimisation mobile et fond de carte officiel 天地图 pour la Chine. L’archive inclut le site et le code source.

## Régions

| id | Région | Statut | Site |
|---|---|---|---|
| `us` | États-Unis | public | construit depuis `pipeline/` → `web/` |
| `uk` | Royaume-Uni | public | `regions/uk/` |
| `eu` | Europe (UE27, AELE, Royaume-Uni, Balkans occidentaux, Moldavie/Ukraine/Biélorussie) | public | `regions/eu/` |
| `na` | Amérique du Nord (États-Unis, Canada, Mexique, Groenland) | public | `regions/na/` |
| `me` | Moyen-Orient et Caucase | public | `regions/me/` |
| `sea` | Asie du Sud-Est (11 pays, ASEAN plus Timor oriental) | public | `regions/sea/` |
| `jpkr` | Japon et les deux Corées | public | `regions/jpkr/` |
| `lac` | Amérique latine et Caraïbes (îles Malouines incluses) | public | `regions/lac/` |
| `anz` | Australie, Nouvelle-Zélande et Pacifique | public | `regions/anz/` |
| `rus` | Russie, Biélorussie et Ukraine | public | `regions/rus/` |
| `sas` | Asie du Sud (8 pays, 142 régions) | public | `regions/sas/` |
| `afr` | Afrique (54 pays, 774 régions) | public | `regions/afr/` |
| `cas` | Asie centrale (5 pays, 47 régions) | public | `regions/cas/` |
| `mng` | Mongolie (22 régions) | public | `regions/mng/` |
| `china` | Chine | public (prototype) | `regions/china/` |

## Démarrage rapide

Il faut [uv](https://docs.astral.sh/uv/) ; il récupère un Python adapté (3.11+).

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# Le site des États-Unis (les données versionnées suffisent) :
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# Une page d'accueil avec un sous-chemin par région publique :
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` et chaque `_site/<region>/` assemblé sont des sites statiques autonomes : déposez-les sur
n'importe quel hébergeur statique, ou laissez le workflow GitHub Pages inclus le faire à chaque
push sur `main`.

## Commandes

```bash
# Pipeline des États-Unis (bibliothèque standard uniquement)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # contrôle qualité ; code de sortie 1 si FAIL
uv run python -m pipeline serve                 # sert web/

# Pipelines régionaux (nécessitent pandas/numpy/shapely/h3/pypinyin)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# Sites
uv run python -m pipeline site build            # toutes les régions publiques → _site/
uv run python -m pipeline site build uk china   # régions nommées, pour un aperçu local
uv run python -m pipeline site serve --port 8765
```

L'assemblage réécrit le canonical / `og:url` / `og:image` de chaque page à partir de
`SITE_BASE_URL` (par défaut : l'adresse Pages de ce dépôt). Réglez-la pour un fork :

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## Organisation

```
pipeline/            moteur partagé + pipeline des États-Unis
  core/              téléchargements mis en cache, projection, grille hexagonale, JSON atomique, base de source
  sources/           un module par source américaine (fetch → interim)
  build/             constructeurs qui placent les données américaines sur la grille → web/data
  check.py           valide web/data selon docs/DATA_CONTRACTS.md
  region.py          répartiteur des scripts regions/*/
  site.py            assemble le moteur partagé + chaque région dans _site/
web/                 le site des États-Unis : moteur usaciv amont + données américaines
engine/              moteur de navigateur partagé pour les sites régionaux (sans données)
regions/<id>/        une région : scripts build/fetch, web/data, web/overrides, README
docs/                DATA_CONTRACTS.md, notes régionales
tests/               suite unittest avec la bibliothèque standard
tools/               scripts d'import/aide ponctuels (inutiles à l'exécution)
.github/workflows/   build + déploiement GitHub Pages
```

Les sites régionaux sont assemblés à partir d'un seul `engine/` partagé : chaque région n'apporte
que son `web/data/` généré et les fichiers qui diffèrent du moteur (`web/overrides/`, par exemple
`index.html`, `js/i18n.js`, `js/format.js`). On évite ainsi dix copies du JavaScript dans le
dépôt.

Le flux est toujours **source → interim → builder → web/data**. Les sources ne connaissent ni les
hexagones ni l'interface ; les constructeurs placent leur sortie sur une grille hexagonale
équivalente d'Albers partagée ; `check` est le garde-fou. Côté navigateur, une petite API
applicative sert de base à la vue de ville, aux conseillers et aux couches de carte — les
surcharges régionales utilisent la même API. Voir
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md).

## Reconstruire les données

Les téléchargements bruts vivent dans le cache partagé `data/raw/` (non versionné). Le pipeline
américain et les pipelines régionaux utilisent le même cache et la même idée
`sources → build`, même si les scripts régionaux restent autonomes pour l'instant (voir
[`regions/README.md`](../../regions/README.md)).

```bash
uv run python -m pipeline all                                  # États-Unis, ~500 Mo de téléchargements
uv run --group regions python -m pipeline region all uk        # Royaume-Uni
```

Le JSON généré est versionné pour chaque région publique : un clone neuf peut donc servir et
déployer sans rien télécharger.

## Licences

- **Code :** MIT. Voir [`LICENSE`](../../LICENSE) ; les mentions amont et la licence usaciv sont
  dans [`NOTICE.md`](../../NOTICE.md) et [`LICENSES/`](../../LICENSES/).
- **Données :** la licence de chaque éditeur. Beaucoup exigent une attribution ; certaines
  compilations sont en CC BY-SA. Le tableau complet est dans [`NOTICE.md`](../../NOTICE.md).
- **Chine :** déployée comme prototype ; pas de revue cartographique, géométrie dérivée de DataV
  incluse aux risques du mainteneur. Voir [`NOTICE.md`](../../NOTICE.md).

## Contribuer

Voir [`CONTRIBUTING.md`](../../CONTRIBUTING.md) ([français](CONTRIBUTING.fr.md)) pour
l'installation, les règles de données et les attentes de PR, et
[`regions/README.md`](../../regions/README.md) pour le contrat de région. Avant d'ouvrir une PR :

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

Les modifications concernant la Chine doivent être vérifiées au regard de [`NOTICE.md`](../../NOTICE.md) avant déploiement.

## Crédits

Basé sur [**usaciv**](https://karpathy.ai/usaciv/) d'Andrej Karpathy (MIT). Les pipelines
régionaux sont issus d'un prototype local `chinaciv` de XSingularity. Les crédits de données
sont listés par source dans [`NOTICE.md`](../../NOTICE.md) et dans l'Almanach de chaque site.

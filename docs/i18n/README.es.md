[Todos los idiomas / All languages](README.md) · [English README](README.en.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**El mundo real como juego de estrategia.**

Una familia de visualizadores estáticos (no son juegos) que dibujan países y regiones reales como
un mapa 4X por turnos: terreno hexagonal pintado a partir de la elevación y la cobertura del
suelo, ciudades con pancartas de rendimiento, recursos, infraestructura, lentes, vista de ciudad
y un consejo de asesores. Cada cifra se remonta a una fuente pública en el **Almanaque** integrado.

Un motor de navegador compartido, una canalización de Python por región. El navegador usa ES
Modules y Canvas 2D puros: sin framework, sin npm, sin paso de compilación. Los datos los
construyen canalizaciones de Python que descargan de fuentes públicas y guardan en caché lo que
obtienen.

**En vivo:** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — desplegado desde `main`
por el flujo de trabajo de GitHub Pages incluido.

> **China se despliega como prototipo.** Sus datos cartográficos generados se versionan y se sirven,
> pero incluyen geometría de prefecturas de Aliyun DataV (concedida solo para prototipos locales) y
> no han pasado la revisión cartográfica (审图号); las fronteras no siguen la representación oficial.
> Trátalo como una demo técnica, no como un mapa oficial. Consulta [`NOTICE.md`](../../NOTICE.md).

> Esta es una traducción del README en inglés. En caso de discrepancia, prevalece la versión
> inglesa.


**Vista mundial:** [abrir el mapa](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) — 175 países y los 20 visualizadores regionales en un solo mapa de proyección Winkel Tripel. Código: [`world/`](../../world/); reconstruir con `uv run python tools/build_world.py`.

**Guías de visado:** [abrir las guías](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) — portales oficiales, categorías comunes, pasos, listas de documentos y notas prácticas por región de visado para residentes de China continental (MVP: Estados Unidos, Canadá, Reino Unido, Schengen, Australia, Nueva Zelanda, Japón, Corea del Sur). Código: [`visa/`](../../visa/).

La guía de Estados Unidos incluye también el [PDF VisitTheUSA](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf) en « Más información ».

**Autoevaluación:** [abrir la autoevaluación](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) — filtrado informativo local en el navegador para estudios, trabajo, migración cualificada y reagrupación familiar en Canadá, Australia, Reino Unido, Nueva Zelanda, Japón, Corea del Sur y Estados Unidos, Hong Kong y Singapur según edad, educación, idioma, experiencia y presupuesto; no es evaluación de elegibilidad ni asesoría legal, las respuestas no se suben.

**Última versión:** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.5.x: vista mundial, 175 países, optimización móvil y el mapa base oficial 天地图 de China. La versión incluye el sitio y el código fuente en un zip.

## Regiones

| id | Región | Estado | Sitio |
|---|---|---|---|
| `us` | Estados Unidos | público | construido desde `pipeline/` → `web/` |
| `ca` | Canada | public | `regions/ca/` |
| `uk` | Reino Unido | público | `regions/uk/` |
| `eu` | Schengen Area (EU Schengen visa) | public | `regions/eu/` |
| `eur` | Other Europe (non-Schengen) | public | `regions/eur/` |
| `au` | Australia | public | `regions/au/` |
| `nz` | New Zealand | public | `regions/nz/` |
| `pac` | Pacific Islands | public | `regions/pac/` |
| `jp` | Japan | public | `regions/jp/` |
| `kr` | South Korea | public | `regions/kr/` |
| `hkmotw` | Taiwan, Hong Kong & Macao (paused) | paused | — |
| `china` | China | público (prototipo) | `regions/china/` |
| `lac` | América Latina y el Caribe (incl. Islas Malvinas) | público | `regions/lac/` |
| `me` | Oriente Medio y Cáucaso | público | `regions/me/` |
| `afr` | África (54 países, 774 regiones) | público | `regions/afr/` |
| `sas` | Asia meridional (8 países, 142 regiones) | público | `regions/sas/` |
| `sea` | Sudeste Asiático (11 países, ASEAN más Timor-Leste) | público | `regions/sea/` |
| `cas` | Asia Central (5 países, 47 regiones) | público | `regions/cas/` |
| `rus` | Rusia, Bielorrusia y Ucrania | público | `regions/rus/` |
| `mng` | Mongolia (22 regiones) | público | `regions/mng/` |

## Inicio rápido

Necesitas [uv](https://docs.astral.sh/uv/); descarga un Python adecuado (3.11+).

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# El sitio de EE. UU. (los datos versionados son suficientes):
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# Una página de inicio con una ruta por región pública:
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` y cada `_site/<region>/` ensamblado son sitios estáticos autocontenidos: súbelos a
cualquier hosting estático o deja que el flujo de GitHub Pages incluido lo haga en cada push a
`main`.

## Comandos

```bash
# Canalización de EE. UU. (solo biblioteca estándar)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # control de calidad; sale con 1 si FAIL
uv run python -m pipeline serve                 # sirve web/

# Canalizaciones regionales (necesitan pandas/numpy/shapely/h3/pypinyin)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# Sitios
uv run python -m pipeline site build            # todas las regiones públicas → _site/
uv run python -m pipeline site build uk china   # regiones indicadas, para vista local
uv run python -m pipeline site serve --port 8765
```

El ensamblado reescribe el canonical / `og:url` / `og:image` de cada página desde
`SITE_BASE_URL` (por defecto, la dirección de Pages de este repositorio). Ajusta la variable si
publicas un fork:

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## Estructura

```
pipeline/            motor compartido + canalización de EE. UU.
  core/              descargas en caché, proyección, rejilla hexagonal, JSON atómico, base de fuentes
  sources/           un módulo por fuente estadounidense (fetch → interim)
  build/             constructores que ponen los datos de EE. UU. en la rejilla → web/data
  check.py           valida web/data según docs/DATA_CONTRACTS.md
  region.py          despachador de los scripts de regions/*/
  site.py            ensambla el motor compartido + cada región en _site/
web/                 el sitio de EE. UU.: motor usaciv original + datos de EE. UU.
engine/              motor de navegador compartido para los sitios regionales (sin datos)
regions/<id>/        una región: scripts build/fetch, web/data, web/overrides, README
docs/                DATA_CONTRACTS.md, notas de regiones
tests/               suite unittest solo con biblioteca estándar
tools/               scripts de importación/ayuda puntuales (no se usan en ejecución)
.github/workflows/   compilación + despliegue de GitHub Pages
```

Los sitios regionales se ensamblan desde un único `engine/` compartido: cada región solo aporta
su `web/data/` generado y los archivos que difieren del motor (`web/overrides/`, como
`index.html`, `js/i18n.js`, `js/format.js`). Así no quedan diez copias del JavaScript en el
repositorio.

El flujo es siempre **source → interim → builder → web/data**. Las fuentes no saben nada de
hexágonos ni de la interfaz; los constructores colocan su salida en una rejilla hexagonal de
Albers de áreas iguales compartida; `check` es la puerta. En el navegador hay una pequeña API de
aplicación sobre la que se construyen la vista de ciudad, los asesores y las capas de mapa — las
sobrescrituras regionales usan la misma API. Consulta
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md).

## Reconstruir los datos

Las descargas originales viven en la caché compartida `data/raw/` (no versionada). La
canalización de EE. UU. y las regionales usan la misma caché y la misma idea
`sources → build`, aunque los scripts regionales siguen siendo independientes por ahora (consulta
[`regions/README.md`](../../regions/README.md)).

```bash
uv run python -m pipeline all                                  # EE. UU., ~500 MB de descargas
uv run --group regions python -m pipeline region all uk        # Reino Unido
```

El JSON generado está versionado para cada región pública, así que un clon nuevo puede servir y
desplegar sin descargar nada.

## Licencias

- **Código:** MIT. Consulta [`LICENSE`](../../LICENSE); los avisos originales y la licencia de
  usaciv están en [`NOTICE.md`](../../NOTICE.md) y [`LICENSES/`](../../LICENSES/).
- **Datos:** la licencia de cada editor. Muchos exigen atribución; algunas recopilaciones son
  CC BY-SA. La tabla completa está en [`NOTICE.md`](../../NOTICE.md).
- **China:** desplegada como prototipo; sin revisión cartográfica, geometría derivada de DataV
  incluida bajo responsabilidad del mantenedor. Consulta [`NOTICE.md`](../../NOTICE.md).

## Contribuir

Consulta [`CONTRIBUTING.md`](../../CONTRIBUTING.md) ([español](CONTRIBUTING.es.md)) para la
instalación, las reglas de datos y las expectativas de PR, y
[`regions/README.md`](../../regions/README.md) para el contrato de región. Antes de abrir un PR:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

Los cambios sobre China deben revisarse contra [`NOTICE.md`](../../NOTICE.md) antes de desplegar.

## Créditos

Basado en [**usaciv**](https://karpathy.ai/usaciv/) de Andrej Karpathy (MIT). Las canalizaciones
regionales nacieron de un prototipo local `chinaciv` de XSingularity. Los créditos de datos se
listan por fuente en [`NOTICE.md`](../../NOTICE.md) y en el Almanaque de cada sitio.

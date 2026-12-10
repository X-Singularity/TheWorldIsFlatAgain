[Todos los idiomas / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# Contribuir

Gracias por ayudar. TheWorldIsFlatAgain es una familia de visualizadores estáticos construidos a
partir de datos públicos: el navegador usa ES Modules y Canvas 2D puros, las canalizaciones son
Python. No hay npm ni paso de compilación en el navegador.

> Esta es una traducción del CONTRIBUTING en inglés. En caso de discrepancia, prevalece la
> versión inglesa.

## Instalación

Necesitas [uv](https://docs.astral.sh/uv/); descarga un Python adecuado (3.11+).

```bash
uv sync                                  # motor + canalización de EE. UU.: solo biblioteca estándar
uv run --group regions …                 # canalizaciones regionales (pandas, numpy, shapely, h3, pypinyin, rasterio)
uv run --group regions --group landcover …   # opcional: descarga/remuestreo de cobertura del suelo
```

## Ejecutar y probar

```bash
uv run python -m unittest discover -s tests   # 180+ pruebas, biblioteca estándar
uv run python -m pipeline check               # control de calidad de datos de EE. UU. (sale con 1 si FAIL)
uv run python -m pipeline serve               # el sitio de EE. UU.
uv run python -m pipeline site build          # todas las regiones públicas → _site/
uv run python -m pipeline site serve          # la página de inicio + todas las regiones públicas
```

## Reglas de datos

- `data/raw/` es una caché de descargas compartida por todas las regiones. **Nunca la
  versiones.** Para reutilizar una caché existente sin volver a descargar, crea un enlace
  simbólico: `ln -s /path/to/raw data/raw`.
- Las regiones públicas versionan su `regions/<id>/web/data/*.json` generado.
- **China se despliega como prototipo.** Sus datos generados están versionados. Antes de cambiar
  los datos o el despliegue, lee [`NOTICE.md`](../../NOTICE.md): incluyen geometría derivada de DataV
  y no han pasado la revisión cartográfica.
- Mantén la atribución de cada fuente en el `NOTICE.md` del sitio y en el Almanaque integrado.
  El material CC BY requiere atribución; las recopilaciones CC BY-SA siguen siendo share-alike.
  El código es MIT; los datos no.
- Las compilaciones deben ser deterministas: ejecutar un constructor dos veces con la misma
  caché debe producir archivos idénticos. Evita iteraciones de set/dict sin orden que cambien la
  salida.

## Añadir una región

Consulta [`regions/README.md`](../../regions/README.md) para el contrato. En resumen: crea
`regions/<id>/` con un `build_<id>.py` autónomo, un `region.json` (`site_title` y
`default_lang` determinan el título de la página y el idioma de la interfaz), los datos
generados en `web/data/`, y los archivos que difieren del motor compartido en `web/overrides/`.
Luego:

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # vista local, sin despliegue
uv run python -m unittest discover -s tests
```

## Pull requests

- Un asunto por PR; una nueva región puede ser un PR.
- Ejecuta las pruebas y `site build`, e incluye una captura para cambios visibles.
- No cambies el `SITE_BASE_URL` predeterminado; los forks lo sobrescriben al ensamblar.
- Indica explícitamente los cambios de fuente de datos o de licencia.

Al contribuir código aceptas licenciarlo bajo MIT; las contribuciones de datos deben conservar la
licencia de su editor.

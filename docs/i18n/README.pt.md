[Todos os idiomas / All languages](README.md) · [English README](README.en.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**O mundo real como jogo de estratégia.**

Uma família de visualizadores estáticos (não são jogos) que desenham países e regiões reais como
um mapa 4X por turnos: terreno hexagonal pintado a partir de elevação e cobertura do solo,
cidades com faixas de rendimento, recursos, infraestrutura, lentes, visão da cidade e um conselho
de conselheiros. Cada número remonta a uma fonte pública no **Almanaque** integrado.

Um motor de navegador compartilhado, um pipeline Python por região. O navegador usa ES Modules e
Canvas 2D puros — sem framework, sem npm, sem etapa de build. Os dados são construídos por
pipelines Python que baixam de fontes públicas e armazenam em cache o que buscam.

**Ao vivo:** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — implantado a partir de
`main` pelo fluxo de trabalho do GitHub Pages incluído.

> **A China é implantada como protótipo.** Os dados cartográficos gerados são versionados e
> servidos, mas incluem geometria de prefeituras do Aliyun DataV (licenciada apenas para protótipos
> locais) e não passaram pela revisão cartográfica (审图号); as fronteiras não seguem a
> representação oficial. Trate como uma demo técnica, não como um mapa oficial. Veja
> [`NOTICE.md`](../../NOTICE.md).

> Esta é uma tradução do README em inglês. Em caso de divergência, prevalece a versão em inglês.


**Visão mundial:** [abrir o mapa](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) — 175 países e os 20 visualizadores regionais em um único mapa de projeção Winkel Tripel. Fonte: [`world/`](../../world/); reconstruir com `uv run python tools/build_world.py`.

**Guias de visto:** [abrir as guias](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) — portais oficiais, categorias comuns, etapas, listas de documentos e notas práticas por região de visto para residentes da China continental (MVP: Estados Unidos, Canadá, Reino Unido, Schengen, Austrália, Nova Zelândia, Japão, Coreia do Sul). Fonte: [`visa/`](../../visa/).

O guia dos EUA inclui também o [PDF VisitTheUSA](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf) em "Leitura complementar".

**Autoavaliação:** [abrir a autoavaliação](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) — filtragem informativa local no navegador para estudo, trabalho, migração qualificada e reunificação familiar no Canadá, Austrália, Reino Unido, Nova Zelândia, Japão, Coreia do Sul e Estados Unidos, Hong Kong e Singapura conforme idade, escolaridade, idioma, experiência e orçamento; não é avaliação de elegibilidade nem consultoria jurídica, respostas não são enviadas.

**Última versão:** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.5.x: visão mundial, 175 países, otimização móvel e o mapa-base oficial 天地图 da China. A versão inclui o site e o código-fonte em um zip.

## Regiões

| id | Região | Estado | Site |
|---|---|---|---|
| `us` | Estados Unidos | público | construído a partir de `pipeline/` → `web/` |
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
| `china` | China | público (protótipo) | `regions/china/` |
| `lac` | América Latina e Caribe (incl. Ilhas Malvinas) | público | `regions/lac/` |
| `me` | Oriente Médio e Cáucaso | público | `regions/me/` |
| `afr` | África (54 países, 774 regiões) | público | `regions/afr/` |
| `sas` | Sul da Ásia (8 países, 142 regiões) | público | `regions/sas/` |
| `sea` | Sudeste Asiático (11 países, ASEAN mais Timor-Leste) | público | `regions/sea/` |
| `cas` | Ásia Central (5 países, 47 regiões) | público | `regions/cas/` |
| `rus` | Rússia, Bielorrússia e Ucrânia | público | `regions/rus/` |
| `mng` | Mongólia (22 regiões) | público | `regions/mng/` |

## Início rápido

Você precisa do [uv](https://docs.astral.sh/uv/); ele baixa um Python adequado (3.11+).

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# O site dos EUA (os dados versionados bastam):
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# Uma página inicial com um subcaminho por região pública:
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` e cada `_site/<region>/` montado são sites estáticos autossuficientes: envie-os para
qualquer hospedagem estática ou deixe o fluxo do GitHub Pages incluído fazer isso a cada push em
`main`.

## Comandos

```bash
# Pipeline dos EUA (somente biblioteca padrão)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # controle de qualidade; sai com 1 em FAIL
uv run python -m pipeline serve                 # serve web/

# Pipelines regionais (precisam de pandas/numpy/shapely/h3/pypinyin)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# Sites
uv run python -m pipeline site build            # todas as regiões públicas → _site/
uv run python -m pipeline site build uk china   # regiões indicadas, para prévia local
uv run python -m pipeline site serve --port 8765
```

A montagem reescreve o canonical / `og:url` / `og:image` de cada página a partir de
`SITE_BASE_URL` (padrão: o endereço do Pages deste repositório). Ajuste ao publicar um fork:

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## Estrutura

```
pipeline/            motor compartilhado + pipeline dos EUA
  core/              downloads em cache, projeção, grade hexagonal, JSON atômico, base de fontes
  sources/           um módulo por fonte dos EUA (fetch → interim)
  build/             construtores que põem os dados dos EUA na grade → web/data
  check.py           valida web/data conforme docs/DATA_CONTRACTS.md
  region.py          despachante dos scripts de regions/*/
  site.py            monta o motor compartilhado + cada região em _site/
web/                 o site dos EUA: motor usaciv original + dados dos EUA
engine/              motor de navegador compartilhado para os sites regionais (sem dados)
regions/<id>/        uma região: scripts build/fetch, web/data, web/overrides, README
docs/                DATA_CONTRACTS.md, notas de regiões
tests/               suíte unittest apenas com biblioteca padrão
tools/               scripts de importação/ajuda pontuais (não usados em execução)
.github/workflows/   build + implantação do GitHub Pages
```

Os sites regionais são montados a partir de um único `engine/` compartilhado: cada região
contribui apenas com seu `web/data/` gerado e os arquivos que diferem do motor
(`web/overrides/`, como `index.html`, `js/i18n.js`, `js/format.js`). Assim não ficam dez cópias
do JavaScript no repositório.

O fluxo é sempre **source → interim → builder → web/data**. As fontes não sabem nada sobre
hexágonos ou interface; os construtores põem sua saída numa grade hexagonal de Albers de áreas
iguais compartilhada; `check` é o portão. No navegador há uma pequena API de aplicação sobre a
qual a visão da cidade, os conselheiros e as camadas de mapa são construídos — as sobreposições
regionais usam a mesma API. Veja [`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md).

## Reconstruir os dados

Os downloads brutos ficam no cache compartilhado `data/raw/` (não versionado). O pipeline dos
EUA e os regionais usam o mesmo cache e a mesma ideia `sources → build`, embora os scripts
regionais ainda sejam independentes por enquanto (veja
[`regions/README.md`](../../regions/README.md)).

```bash
uv run python -m pipeline all                                  # EUA, ~500 MB de downloads
uv run --group regions python -m pipeline region all uk        # Reino Unido
```

O JSON gerado é versionado para cada região pública, então um clone novo pode servir e implantar
sem baixar nada.

## Licenças

- **Código:** MIT. Veja [`LICENSE`](../../LICENSE); os avisos originais e a licença do usaciv
  estão em [`NOTICE.md`](../../NOTICE.md) e [`LICENSES/`](../../LICENSES/).
- **Dados:** a licença de cada publicador. Muitos exigem atribuição; algumas compilações são
  CC BY-SA. A tabela completa está em [`NOTICE.md`](../../NOTICE.md).
- **China:** implantada como protótipo; sem revisão cartográfica, geometria derivada do DataV
  incluída por conta e risco do mantenedor. Veja [`NOTICE.md`](../../NOTICE.md).

## Contribuir

Veja [`CONTRIBUTING.md`](../../CONTRIBUTING.md) ([português](CONTRIBUTING.pt.md)) para instalação,
regras de dados e expectativas de PR, e [`regions/README.md`](../../regions/README.md) para o
contrato de região. Antes de abrir um PR:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

Mudanças sobre a China devem ser revisadas conforme [`NOTICE.md`](../../NOTICE.md) antes da implantação.

## Créditos

Baseado em [**usaciv**](https://karpathy.ai/usaciv/) de Andrej Karpathy (MIT). Os pipelines
regionais nasceram de um protótipo local `chinaciv` de XSingularity. Os créditos de dados são
listados por fonte em [`NOTICE.md`](../../NOTICE.md) e no Almanaque de cada site.

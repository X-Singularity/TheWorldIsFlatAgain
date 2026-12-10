[Todos os idiomas / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# Contribuir

Obrigado por ajudar. TheWorldIsFlatAgain é uma família de visualizadores estáticos construídos
a partir de dados públicos: o navegador usa ES Modules e Canvas 2D puros, os pipelines são
Python. Não há npm nem etapa de build no navegador.

> Esta é uma tradução do CONTRIBUTING em inglês. Em caso de divergência, prevalece a versão em
> inglês.

## Instalação

Você precisa do [uv](https://docs.astral.sh/uv/); ele baixa um Python adequado (3.11+).

```bash
uv sync                                  # motor + pipeline dos EUA: somente biblioteca padrão
uv run --group regions …                 # pipelines regionais (pandas, numpy, shapely, h3, pypinyin, rasterio)
uv run --group regions --group landcover …   # opcional: download/reamostragem de cobertura do solo
```

## Executar e testar

```bash
uv run python -m unittest discover -s tests   # 180+ testes, biblioteca padrão
uv run python -m pipeline check               # controle de qualidade dos EUA (sai com 1 em FAIL)
uv run python -m pipeline serve               # o site dos EUA
uv run python -m pipeline site build          # todas as regiões públicas → _site/
uv run python -m pipeline site serve          # a página inicial + todas as regiões públicas
```

## Regras de dados

- `data/raw/` é um cache de downloads compartilhado por todas as regiões. **Nunca o versione.**
  Para reutilizar um cache existente sem baixar de novo, crie um link simbólico:
  `ln -s /path/to/raw data/raw`.
- Regiões públicas versionam o `regions/<id>/web/data/*.json` gerado.
- **A China é implantada como protótipo.** Os dados gerados são versionados. Antes de alterar os
  dados ou a implantação, leia [`NOTICE.md`](../../NOTICE.md): eles incluem geometria derivada do
  DataV e não passaram pela revisão cartográfica.
- Mantenha a atribuição de cada fonte no `NOTICE.md` do site e no Almanaque integrado. Material
  CC BY exige atribuição; compilações CC BY-SA continuam share-alike. O código é MIT; os dados
  não.
- Os builds devem ser determinísticos: rodar um construtor duas vezes com o mesmo cache deve
  gerar arquivos idênticos. Evite iterações de set/dict sem ordem que mudem a saída.

## Adicionar uma região

Consulte [`regions/README.md`](../../regions/README.md) para o contrato. Em resumo: crie
`regions/<id>/` com um `build_<id>.py` autônomo, um `region.json` (`site_title` e
`default_lang` determinam o título da página e o idioma da interface), os dados gerados em
`web/data/`, e os arquivos que diferem do motor compartilhado em `web/overrides/`. Depois:

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # prévia local, sem implantação
uv run python -m unittest discover -s tests
```

## Pull requests

- Um assunto por PR; uma nova região pode ser um PR.
- Rode os testes e o `site build`, e inclua uma captura de tela para mudanças visíveis.
- Não altere o `SITE_BASE_URL` padrão; forks o sobrescrevem na montagem.
- Indique explicitamente mudanças de fonte de dados ou de licença.

Ao contribuir com código, você concorda em licenciá-lo sob MIT; contribuições de dados devem
manter a licença do seu publicador.

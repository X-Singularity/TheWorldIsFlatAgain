[모든 언어 / All languages](README.md) · [English README](README.en.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**현실 세계를 전략 게임으로.**

실제 국가와 지역을 턴제 4X 지도처럼 그리는 정적 시각화 모음입니다(게임은 아닙니다). 고도와
토지 피복으로 칠해진 육각 지형, 수익 배너가 붙은 도시, 자원, 기반 시설, 렌즈, 도시 뷰, 자문단을
갖춥니다. 모든 숫자는 앱 안의 **연감(Almanac)**에서 공개 출처로 추적할 수 있습니다.

브라우저 엔진은 하나, 지역마다 Python 파이프라인이 하나입니다. 브라우저 측은 순수 ES Modules와
Canvas 2D이며 프레임워크도, npm도, 빌드 단계도 없습니다. 데이터는 Python 파이프라인이 공개
출처에서 내려받아 캐시하며 구축합니다.

**라이브:** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — 포함된 GitHub Pages
워크플로가 `main`에서 배포합니다.

> **중국은 프로토타입으로 공개 배포됩니다.** 생성된 지도 데이터가 커밋되어 제공되지만, 로컬
> 프로토타입에만 허용된 Aliyun DataV 지급시 형상을 포함하며 지도 심의(审图号)를 거치지 않았습니다.
> 경계는 공식 표현이 아닙니다. 공식 지도가 아닌 기술 데모로 취급하세요. 자세한 내용은
> [`NOTICE.md`](../../NOTICE.md)를 참조하세요.

> 이 문서는 영어 README의 번역본입니다. 내용이 다를 경우 영어 원문이 우선합니다.


**세계 지도:** [지도 열기](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) — 175개국과 20개 지역 시각화를 하나의 Winkel Tripel 투영 지도에 담았습니다. 소스: [`world/`](../../world/), 재생성: `uv run python tools/build_world.py`.

**비자 가이드:** [가이드 열기](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) — 중국 본토 거주자용 비자 지역별 공식 포털, 주요 비자 종류, 신청 절차, 서류 체크리스트, 주의사항을 정리했습니다(MVP: 미국, 캐나다, 영국, EU 솅겐, 호주, 뉴질랜드, 일본, 한국). 소스: [`visa/`](../../visa/).

미국 가이드의 "확장 자료"에 [VisitTheUSA PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf)가 추가되어 있습니다.

**계획 자가 점검:** [자가 점검 열기](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) — 캐나다·호주·영국·뉴질랜드·일본·한국·미국·홍콩·싱가포르의 유학/취업/기술이민/가족 경로를 나이·학력·언어·경력·예산으로 브라우저에서만 정보 스크리닝합니다. 자격 평가나 법률 조언이 아니며 답변은 업로드되지 않습니다.

**최신 릴리스:** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.5.x: 세계 지도, 175개국, 모바일 최적화, 중국 공식 톈디투 베이스맵. 릴리스에 사이트와 소스 zip이 첨부됩니다.

## 지역

| id | 지역 | 상태 | 사이트 |
|---|---|---|---|
| `us` | 미국 | 공개 | `pipeline/` → `web/`에서 구축 |
| `ca` | Canada | public | `regions/ca/` |
| `uk` | 영국 | 공개 | `regions/uk/` |
| `eu` | Schengen Area (EU Schengen visa) | public | `regions/eu/` |
| `eur` | Other Europe (non-Schengen) | public | `regions/eur/` |
| `au` | Australia | public | `regions/au/` |
| `nz` | New Zealand | public | `regions/nz/` |
| `pac` | Pacific Islands | public | `regions/pac/` |
| `jp` | Japan | public | `regions/jp/` |
| `kr` | South Korea | public | `regions/kr/` |
| `hkmotw` | Taiwan, Hong Kong & Macao (paused) | paused | — |
| `china` | 중국 | 공개(프로토타입) | `regions/china/` |
| `lac` | 라틴아메리카·카리브(포클랜드 제도 포함) | 공개 | `regions/lac/` |
| `me` | 중동·코카서스 | 공개 | `regions/me/` |
| `afr` | 아프리카(54개국, 774개 지역) | 공개 | `regions/afr/` |
| `sas` | 남아시아(8개국, 142개 지역) | 공개 | `regions/sas/` |
| `sea` | 동남아시아(11개국, ASEAN 10개국 + 동티모르) | 공개 | `regions/sea/` |
| `cas` | 중앙아시아(5개국, 47개 지역) | 공개 | `regions/cas/` |
| `rus` | 러시아·벨라루스·우크라이나 | 공개 | `regions/rus/` |
| `mng` | 몽골(22개 지역) | 공개 | `regions/mng/` |

## 빠른 시작

[uv](https://docs.astral.sh/uv/)가 필요합니다. 적절한 Python(3.11+)을 자동으로 받아옵니다.

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# 미국 사이트(커밋된 데이터만으로 동작):
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# 공개 지역마다 하위 경로가 있는 랜딩 페이지:
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/`와 조립된 각 `_site/<region>/`은 자체 완결적인 정적 사이트입니다. 어떤 정적 호스팅에도
올릴 수 있고, 포함된 GitHub Pages 워크플로가 `main` 푸시마다 배포하도록 맡길 수도 있습니다.

## 명령

```bash
# 미국 파이프라인(표준 라이브러리만)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # 데이터 품질 게이트, FAIL이면 종료 코드 1
uv run python -m pipeline serve                 # web/ 제공

# 지역 파이프라인(pandas/numpy/shapely/h3/pypinyin 필요)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# 사이트
uv run python -m pipeline site build            # 모든 공개 지역 → _site/
uv run python -m pipeline site build uk china   # 지정 지역만, 로컬 미리보기
uv run python -m pipeline site serve --port 8765
```

조립 시 `SITE_BASE_URL`로 각 페이지의 canonical / `og:url` / `og:image`를 다시 씁니다
(기본값은 이 저장소의 Pages 주소). 포크를 배포한다면 설정하세요:

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## 구조

```
pipeline/            공유 엔진 + 미국 파이프라인
  core/              캐시 다운로드, 투영, 육각 그리드, 원자적 JSON, 소스 기반 클래스
  sources/           미국 데이터 소스마다 하나의 모듈(fetch → interim)
  build/             미국 데이터를 육각 그리드에 올리는 빌더 → web/data
  check.py           docs/DATA_CONTRACTS.md에 따라 web/data 검증
  region.py          regions/*/ 스크립트 디스패처
  site.py            공유 엔진과 각 지역을 _site/에 조립
web/                 미국 사이트: 업스트림 usaciv 엔진 + 미국 데이터
engine/              지역 사이트용 공유 브라우저 엔진(데이터 없음)
regions/<id>/        한 지역: build/fetch 스크립트, web/data, web/overrides, README
docs/                DATA_CONTRACTS.md, 지역 메모
tests/               표준 라이브러리만 쓰는 unittest 모음
tools/               1회성 가져오기/보조 스크립트(런타임에는 불필요)
.github/workflows/   GitHub Pages 빌드 + 배포
```

지역 사이트는 하나의 공유 `engine/`으로 조립합니다. 각 지역은 생성한 `web/data/`와 엔진과
다른 파일(`web/overrides/`, 예: `index.html`, `js/i18n.js`, `js/format.js`)만 제공합니다.
그래서 저장소에 JavaScript 사본이 열 개 남지 않습니다.

데이터 흐름은 항상 **source → interim → builder → web/data**입니다. 소스는 육각형이나 UI를
모릅니다. 빌더가 출력을 공유 Albers 등면적 육각 그리드에 올리고, `check`가 게이트 역할을 합니다.
브라우저 쪽에는 작은 앱 API가 있어 도시 뷰, 자문단, 지도 레이어가 그 위에 구축됩니다. 지역
오버라이드도 같은 API를 씁니다. 자세한 내용은
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md)를 참조하세요.

## 데이터 다시 만들기

원본 다운로드는 공유 `data/raw/` 캐시에 있습니다(미커밋). 미국 파이프라인과 지역 파이프라인은
같은 캐시와 같은 `sources → build` 방식을 쓰지만, 지역 스크립트는 현재 독립 실행형입니다
([`regions/README.md`](../../regions/README.md) 참조).

```bash
uv run python -m pipeline all                                  # 미국, 약 500 MB 다운로드
uv run --group regions python -m pipeline region all uk        # 영국
```

공개 지역의 생성 JSON은 모두 커밋되어 있어, 새로 클론해도 다운로드 없이 제공·배포할 수 있습니다.

## 라이선스

- **코드:** MIT. [`LICENSE`](../../LICENSE) 참조. 업스트림 고지와 usaciv 라이선스는
  [`NOTICE.md`](../../NOTICE.md)와 [`LICENSES/`](../../LICENSES/)에 있습니다.
- **데이터:** 각 발행처의 라이선스를 따릅니다. 대부분 출처 표시가 필요하고 일부 집계는
  CC BY-SA입니다. 전체 표는 [`NOTICE.md`](../../NOTICE.md)에 있습니다.
- **중국:** 프로토타입으로 배포. 지도 심의 없음. DataV 파생 형상은 유지관리자 책임으로
  포함됩니다. [`NOTICE.md`](../../NOTICE.md) 참조.

## 기여

설정, 데이터 규칙, PR 기대 사항은 [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
([한국어](CONTRIBUTING.ko.md)), 지역 계약은 [`regions/README.md`](../../regions/README.md)를
참조하세요. PR을 열기 전에:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

중국 관련 변경은 배포 전에 [`NOTICE.md`](../../NOTICE.md)를 기준으로 검토해야 합니다.

## 크레딧

Andrej Karpathy의 [**usaciv**](https://karpathy.ai/usaciv/)(MIT)를 기반으로 합니다. 지역
파이프라인은 XSingularity의 로컬 `chinaciv` 프로토타입에서 출발했습니다. 데이터 크레딧은
[`NOTICE.md`](../../NOTICE.md)와 각 사이트의 연감에 나열되어 있습니다.

[모든 언어 / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# 기여

도와주셔서 감사합니다. TheWorldIsFlatAgain은 공개 데이터로 만든 정적 시각화 모음입니다.
브라우저는 순수 ES Modules와 Canvas 2D, 파이프라인은 Python입니다. npm도, 브라우저 빌드
단계도 없습니다.

> 이 문서는 영어 CONTRIBUTING의 번역본입니다. 내용이 다를 경우 영어 원문이 우선합니다.

## 설정

[uv](https://docs.astral.sh/uv/)가 필요합니다. 적절한 Python(3.11+)을 자동으로 받아옵니다.

```bash
uv sync                                  # 엔진 + 미국 파이프라인: 표준 라이브러리만
uv run --group regions …                 # 지역 파이프라인(pandas, numpy, shapely, h3, pypinyin, rasterio)
uv run --group regions --group landcover …   # 선택: 토지 피복 다운로드/리샘플링
```

## 실행과 테스트

```bash
uv run python -m unittest discover -s tests   # 180개 이상의 테스트, 표준 라이브러리만
uv run python -m pipeline check               # 미국 데이터 품질 게이트(FAIL이면 종료 코드 1)
uv run python -m pipeline serve               # 미국 사이트
uv run python -m pipeline site build          # 모든 공개 지역 → _site/
uv run python -m pipeline site serve          # 랜딩 페이지 + 모든 공개 지역
```

## 데이터 규칙

- `data/raw/`는 모든 지역이 공유하는 다운로드 캐시입니다. **절대 커밋하지 마세요.** 기존
  캐시를 다시 내려받지 않고 쓰려면 심볼릭 링크를 만드세요: `ln -s /path/to/raw data/raw`.
- 공개 지역은 생성한 `regions/<id>/web/data/*.json`을 커밋합니다.
- **중국은 프로토타입으로 배포됩니다.** 생성 데이터는 커밋되어 있습니다. 데이터나 배포를
  바꾸기 전에 [`NOTICE.md`](../../NOTICE.md)를 읽으세요. DataV 파생 형상을 포함하며 지도 심의를
  거치지 않았습니다.
- 각 출처의 크레딧을 사이트의 `NOTICE.md`와 앱 안의 연감에 남기세요. CC BY 자료는 출처 표시가
  필요하고, CC BY-SA 집계는 같은 라이선스로 공유합니다. 코드는 MIT이지만 데이터는 아닙니다.
- 빌드는 결정적이어야 합니다. 같은 캐시로 두 번 실행하면 완전히 같은 파일이 나와야 합니다.
  출력을 바꾸는 순서 없는 set/dict 반복은 피하세요.

## 지역 추가

계약은 [`regions/README.md`](../../regions/README.md)를 참조하세요. 요약하면,
`regions/<id>/`를 만들고 독립 실행형 `build_<id>.py`, `region.json`(`site_title`과
`default_lang`이 페이지 제목과 UI 언어를 결정), `web/data/`의 생성 데이터, 그리고 공유
엔진과 다른 파일을 `web/overrides/`에 둡니다. 그다음:

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # 로컬 미리보기, 배포 없음
uv run python -m unittest discover -s tests
```

## 풀 리퀘스트

- PR 하나에는 한 가지 관심사만. 새 지역은 하나의 PR이면 됩니다.
- 테스트와 `site build`를 실행하고, 눈에 보이는 변경에는 스크린샷을 첨부하세요.
- 기본 `SITE_BASE_URL`을 바꾸지 마세요. 포크가 조립 시 덮어씁니다.
- 데이터 출처나 라이선스 변경은 명시하세요.

코드를 기여하면 MIT 라이선스로 제공하는 데 동의하는 것으로 봅니다. 데이터 기여는 해당
발행처의 라이선스를 유지해야 합니다.

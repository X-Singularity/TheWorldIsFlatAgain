[所有語言 / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# 貢獻

感謝參與。TheWorldIsFlatAgain 是一組用公開資料建置的靜態視覺化：瀏覽器端是純 ES Modules
與 Canvas 2D，管線是 Python。沒有 npm，也沒有瀏覽器建置步驟。

> 本文是英文 CONTRIBUTING 的譯本。如有出入，以英文版為準。

## 安裝

需要 [uv](https://docs.astral.sh/uv/)；它會自動取得合適的 Python（3.11+）。

```bash
uv sync                                  # 引擎 + 美國管線：僅標準函式庫
uv run --group regions …                 # 區域管線（pandas、numpy、shapely、h3、pypinyin、rasterio）
uv run --group regions --group landcover …   # 選用：土地覆蓋下載/重取樣
```

## 執行與測試

```bash
uv run python -m unittest discover -s tests   # 180+ 個測試，僅標準函式庫
uv run python -m pipeline check               # 美國資料品質閘門（FAIL 時結束碼 1）
uv run python -m pipeline serve               # 美國網站
uv run python -m pipeline site build          # 所有公開區域 → _site/
uv run python -m pipeline site serve          # 入口頁 + 所有公開區域
```

## 資料規則

- `data/raw/` 是所有區域共用的下載快取。**不要提交它。** 想重用既有快取而不重新下載，
  可以建立符號連結：`ln -s /path/to/raw data/raw`。
- 公開區域提交產生的 `regions/<id>/web/data/*.json`。
- **中國以原型方式部署。** 其產生資料已納入版本庫。修改資料或部署前請閱讀
  [`NOTICE.md`](../../NOTICE.md)：其中包含 DataV 衍生幾何，且未審圖。
- 在網站的 `NOTICE.md` 與應用內年鑑中保留每個來源的署名。CC BY 素材需要署名；CC BY-SA
  彙編保持同授權分享。程式碼是 MIT；資料不是。
- 建置應當具確定性：同一份快取跑兩次必須得到完全相同的檔案。避免會改變輸出的無序 set/dict 迭代。

## 新增區域

契約見 [`regions/README.md`](../../regions/README.md)。簡言之：建立 `regions/<id>/`，包含
獨立的 `build_<id>.py`、`region.json`（`site_title` 與 `default_lang` 驅動頁面標題和介面
語言）、`web/data/` 下的產生資料，以及與共用引擎不同的檔案放在 `web/overrides/`。然後：

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # 本機預覽，不部署
uv run python -m unittest discover -s tests
```

## Pull Request

- 每個 PR 只做一件事；新增一個區域可以是一個 PR。
- 執行測試與 `site build`；可見變更請附截圖。
- 不要修改預設 `SITE_BASE_URL`；fork 在組裝時覆蓋它。
- 明確說明資料來源或授權變更。

提交程式碼即表示你同意以 MIT 授權貢獻程式碼；資料貢獻必須保留其發佈者的授權。

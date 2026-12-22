[所有語言 / All languages](README.md) · [English README](README.en.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**把真實世界做成策略遊戲。**

一組靜態視覺化（不是遊戲）：把真實的國家和地區畫成回合制 4X 地圖——由高程與土地覆蓋著色
的六邊形地形、帶產出橫幅的城市、資源、基礎設施、鏡頭（Lenses）、城市檢視與顧問團。每個
數字都能在應用內的**年鑑（Almanac）**中追溯到公開來源。

一套共用的瀏覽器引擎，每個區域一條 Python 資料管線。瀏覽器端是純 ES Modules 與 Canvas 2D——
沒有框架、沒有 npm、沒有建置步驟。資料由 Python 管線從公開來源下載並快取建置。

**線上：** <https://x-singularity.github.io/TheWorldIsFlatAgain/> —— 由內建的 GitHub Pages
工作流程從 `main` 部署。

> **中國以原型方式公開部署。** 產生的地圖資料已納入版本庫並提供存取，但包含阿里雲 DataV 的
> 地級市幾何（僅授權本機原型使用），且未經過審圖（審圖號）；邊界不是官方畫法。請把它當作
> 技術示範，而非官方地圖。見 [`NOTICE.md`](../../NOTICE.md)。

> 本文是英文 README 的譯本。如有出入，以英文版為準。


**世界總圖：** [開啟地圖](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) —— 175 個國家與 20 個區域站點匯聚在一張Winkel Tripel 投影地圖上。原始碼見 [`world/`](../../world/)；用 `uv run python tools/build_world.py` 重建。

**簽證指南：** [開啟指南](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) —— 按簽證地區整理的官方入口、常見類別、辦理步驟、材料清單與注意事項（MVP：美國、加拿大、英國、歐盟申根、澳洲、紐西蘭、日本、韓國）。原始碼見 [`visa/`](../../visa/)。

美國指南的「擴展資料」另附 [VisitTheUSA PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf)。

**規劃自測：** [開啟自測](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) —— 在瀏覽器本地按年齡、學歷、語言、經驗和預算，為加拿大、澳洲、英國、紐西蘭、日本、韓國、美國、香港、新加坡篩選留學/工作/技術移民/家庭團聚路徑；不是資格評估或法律意見，答案不上傳。

**最新發佈：** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) —— v0.5.x：世界總圖、175 國覆蓋、行動版優化與 China 官方天地圖底圖；發佈附件包含整站與原始碼 zip。

## 區域

| id | 區域 | 狀態 | 網站 |
|---|---|---|---|
| `us` | 美國 | 公開 | 由 `pipeline/` → `web/` 建置 |
| `ca` | 加拿大 | 公開 | `regions/ca/` |
| `uk` | 英國 | 公開 | `regions/uk/` |
| `eu` | 欧盟申根签 | 公開 | `regions/eu/` |
| `eur` | 欧洲其他 | 公開 | `regions/eur/` |
| `au` | 澳大利亚 | 公開 | `regions/au/` |
| `nz` | 新西兰 | 公開 | `regions/nz/` |
| `pac` | 太平洋岛国 | 公開 | `regions/pac/` |
| `jp` | 日本 | 公開 | `regions/jp/` |
| `kr` | 韩国 | 公開 | `regions/kr/` |
| `hkmotw` | 台港澳（暂停） | 暫停 | — |
| `china` | 中國 | 公開（原型） | `regions/china/` |
| `lac` | 拉美與加勒比（含福克蘭群島） | 公開 | `regions/lac/` |
| `me` | 中東與高加索 | 公開 | `regions/me/` |
| `afr` | 非洲（54 國，774 個一級區域） | 公開 | `regions/afr/` |
| `sas` | 南亞（8 國，142 個一級區域） | 公開 | `regions/sas/` |
| `sea` | 東南亞（11 國，東協十國加東帝汶） | 公開 | `regions/sea/` |
| `cas` | 中亞（5 國，47 個一級區域） | 公開 | `regions/cas/` |
| `rus` | 俄羅斯、白俄羅斯與烏克蘭 | 公開 | `regions/rus/` |
| `mng` | 蒙古（22 個一級區域） | 公開 | `regions/mng/` |

## 快速開始

需要 [uv](https://docs.astral.sh/uv/)；它會自動取得合適的 Python（3.11+）。

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# 美國網站（已提交的資料就足夠）：
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# 一個入口頁，每個公開區域一個子路徑：
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` 和組裝後的每個 `_site/<region>/` 都是自包含的靜態網站：可上傳到任意靜態託管，
也可以讓內建的 GitHub Pages 工作流程在每次推送到 `main` 時自動部署。

## 指令

```bash
# 美國管線（僅標準函式庫）
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # 資料品質閘門；FAIL 時結束碼 1
uv run python -m pipeline serve                 # 提供 web/

# 區域管線（需要 pandas/numpy/shapely/h3/pypinyin）
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# 網站
uv run python -m pipeline site build            # 所有公開區域 → _site/
uv run python -m pipeline site build uk china   # 指定區域，用於本機預覽
uv run python -m pipeline site serve --port 8765
```

組裝時會用 `SITE_BASE_URL` 重寫每個頁面的 canonical / `og:url` / `og:image`
（預設是本儲存庫的 Pages 位址）。發佈 fork 時請設定它：

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## 目錄結構

```
pipeline/            共用引擎 + 美國管線
  core/              快取下載、投影、六邊形網格、原子 JSON、來源基類
  sources/           每個美國資料來源一個模組（fetch → interim）
  build/             把美國資料放到六邊形網格上的建置器 → web/data
  check.py           依 docs/DATA_CONTRACTS.md 驗證 web/data
  region.py          regions/*/ 腳本的排程器
  site.py            把共用引擎與各區域組裝進 _site/
web/                 美國網站：上游 usaciv 引擎 + 美國資料
engine/              區域網站共用的瀏覽器引擎（無資料）
regions/<id>/        一個區域：建置/下載腳本、web/data、web/overrides、README
docs/                DATA_CONTRACTS.md、區域說明
tests/               僅標準函式庫的 unittest 測試
tools/               一次性匯入/輔助腳本（執行時不使用）
.github/workflows/   GitHub Pages 建置 + 部署
```

區域網站由同一個共用 `engine/` 組裝：每個區域只貢獻自己產生的 `web/data/` 和與引擎不同的
檔案（`web/overrides/`，例如 `index.html`、`js/i18n.js`、`js/format.js`）。這樣儲存庫裡不會
出現十份重複的 JavaScript。

資料流始終是 **source → interim → builder → web/data**。資料來源不關心六邊形或 UI；建置器把
輸出放到共用的 Albers 等面積六邊形網格上；`check` 是閘門。瀏覽器端有一個小型應用 API，
城市檢視、顧問和圖層都建立在它之上——區域覆蓋檔案也用同一套 API。見
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md)。

## 重建資料

原始下載存放在共用的 `data/raw/` 快取中（不納入版本庫）。美國管線與區域管線使用同一份快取和相同的
`sources → build` 思路，不過區域腳本目前仍是獨立的（見 [`regions/README.md`](../../regions/README.md)）。

```bash
uv run python -m pipeline all                                  # 美國，約 500 MB 下載
uv run --group regions python -m pipeline region all uk        # 英國
```

每個公開區域的產生 JSON 都已提交，因此全新複製無需下載即可服務和部署。

## 授權

- **程式碼：** MIT。見 [`LICENSE`](../../LICENSE)；上游聲明與 usaciv 授權在
  [`NOTICE.md`](../../NOTICE.md) 與 [`LICENSES/`](../../LICENSES/)。
- **資料：** 各發佈者自己的授權。許多要求署名；部分彙編為 CC BY-SA。完整表格見
  [`NOTICE.md`](../../NOTICE.md)。
- **中國：** 以原型方式部署；未審圖，DataV 衍生幾何由維護者自擔風險納入。見
  [`NOTICE.md`](../../NOTICE.md)。

## 貢獻

安裝、資料規則和 PR 要求見 [`CONTRIBUTING.md`](../../CONTRIBUTING.md)（[繁體中文](CONTRIBUTING.zh-Hant.md)），
區域契約見 [`regions/README.md`](../../regions/README.md)。提交 PR 前：

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

中國相關變更在部署前須對照 [`NOTICE.md`](../../NOTICE.md) 審核。

## 致謝

基於 Andrej Karpathy 的 [**usaciv**](https://karpathy.ai/usaciv/)（MIT）建置。區域管線源自
XSingularity 的本機 `chinaciv` 原型。資料來源逐一列在 [`NOTICE.md`](../../NOTICE.md) 和各網站
的年鑑中。

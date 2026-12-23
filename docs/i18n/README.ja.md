[简体中文](../../README.md) · [English](README.en.md) · **日本語** · [Français](README.fr.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**現実の世界をストラテジーゲームにする。**

実際の国や地域をターン制 4X マップのように描く、静的なビジュアライザー群です（ゲームでは
ありません）。標高と土地被覆から塗られたヘックス地形、収益バナー付きの都市、資源、インフラ、
レンズ、都市ビュー、顧問団を備えます。すべての数字はアプリ内の**年鑑（Almanac）**で公開
データにたどることができます。

ブラウザエンジンは 1 つ、地域ごとに Python パイプラインが 1 つ。ブラウザ側は素の ES Modules
と Canvas 2D で、フレームワークも npm もビルド手順もありません。データは Python パイプラインが
公開データをダウンロードし、キャッシュしながら構築します。

**公開サイト：** <https://x-singularity.github.io/TheWorldIsFlatAgain/> —— 同梱の GitHub Pages
ワークフローが `main` からデプロイします。

> **中国はプロトタイプとして公開デプロイされています。** 生成された地図データはコミットされ配信
> されていますが、ローカル試作にのみ許諾された Aliyun DataV の地級市形状を含み、地図審査
> （審図号）も受けていません。境界は公式の表現ではありません。公式地図ではなく技術デモとして
> 扱ってください。詳細は [`NOTICE.md`](../../NOTICE.md) を参照してください。

> これは英語版 README の翻訳です。内容が異なる場合は英語版が優先されます。


**世界全体マップ：** [地図を開く](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) —— 175 か国と 20 の地域ビジュアライザーを1枚のWinkel Tripel 投影図に。ソースは [`world/`](../../world/)、`uv run python tools/build_world.py` で再生成。

**ビザガイド：** [ガイドを開く](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) —— 中国本土在住者向けに、ビザ地域別の公式入口・適用条件・一般的な種類・手続き手順・逆算タイムライン・ページ内目次と横断検索・書類チェックリスト（ローカルでチェック/印刷/エクスポート可 txt/Markdown/HTML）・費用/処理時間の説明・入国後の注意・FAQ をまとめました（MVP：アメリカ、カナダ、イギリス、EUシェンゲン、オーストラリア、ニュージーランド、日本、韓国、香港、シンガポール、マレーシア、タイ、UAE、および中国パスポート/出入国書類ガイド）。ソース: [`visa/`](../../visa/)。

米国ガイドの「参考資料」には [VisitTheUSA PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf) も掲載しています。

**プランニング自己チェック：** [自己チェックを開く](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) —— カナダ・オーストラリア・イギリス・EUシェンゲン・ニュージーランド・日本・韓国・アメリカ・香港・シンガポールの留学/就労/技術移民/家族のルートを、年齢・学歴・語学・経験・予算からブラウザ内だけで情報スクリーニング。資格評価や法的助言ではなく、回答は送信されません。

**最新リリース：** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.5.x：世界全体マップ、175 か国、モバイル最適化、中国の公式天地図ベースマップ。リリースにはサイトとソースの zip が添付されます。

## 地域

| id | 地域 | 状態 | サイト |
|---|---|---|---|
| `us` | アメリカ合衆国 | 公開 | `pipeline/` → `web/` で構築 |
| `ca` | Canada | 公開 | `regions/ca/` |
| `uk` | イギリス | 公開 | `regions/uk/` |
| `eu` | Schengen Area (EU Schengen visa) | 公開 | `regions/eu/` |
| `eur` | Other Europe (non-Schengen) | 公開 | `regions/eur/` |
| `au` | Australia | 公開 | `regions/au/` |
| `nz` | New Zealand | 公開 | `regions/nz/` |
| `pac` | Pacific Islands | 公開 | `regions/pac/` |
| `jp` | Japan | 公開 | `regions/jp/` |
| `kr` | South Korea | 公開 | `regions/kr/` |
| `hkmotw` | Taiwan, Hong Kong & Macao (paused) | paused | — |
| `china` | 中国 | 公開（プロトタイプ） | `regions/china/` |
| `lac` | ラテンアメリカ・カリブ（フォークランド諸島を含む） | 公開 | `regions/lac/` |
| `me` | 中東・コーカサス | 公開 | `regions/me/` |
| `afr` | アフリカ（54 か国、774 地域） | 公開 | `regions/afr/` |
| `sas` | 南アジア（8 か国、142 地域） | 公開 | `regions/sas/` |
| `sea` | 東南アジア（11 か国、ASEAN 10 か国＋東ティモール） | 公開 | `regions/sea/` |
| `cas` | 中央アジア（5 か国、47 地域） | 公開 | `regions/cas/` |
| `rus` | ロシア・ベラルーシ・ウクライナ | 公開 | `regions/rus/` |
| `mng` | モンゴル（22 地域） | 公開 | `regions/mng/` |

## クイックスタート

[uv](https://docs.astral.sh/uv/) が必要です。適切な Python（3.11+）を自動で取得します。

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# アメリカのサイト（コミット済みデータだけで動きます）：
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# 公開地域ごとのサブパスを持つランディングページ：
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` と組み立てられた各 `_site/<region>/` は自己完結の静的サイトです。任意の静的ホストに
アップロードできますし、同梱の GitHub Pages ワークフローに `main` への push ごとに任せることも
できます。

## コマンド

```bash
# アメリカのパイプライン（標準ライブラリのみ）
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # データ品質ゲート。FAIL で終了コード 1
uv run python -m pipeline serve                 # web/ を配信

# 地域のパイプライン（pandas/numpy/shapely/h3/pypinyin が必要）
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# サイト
uv run python -m pipeline site build            # 公開地域すべて → _site/
uv run python -m pipeline site build uk china   # 指定地域のみ（ローカル確認用）
uv run python -m pipeline site serve --port 8765
```

組み立て時には `SITE_BASE_URL` から各ページの canonical / `og:url` / `og:image` を書き換えます
（既定値はこのリポジトリの Pages アドレス）。fork を公開する場合は設定してください：

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## 構成

```
pipeline/            共有エンジン + アメリカのパイプライン
  core/              キャッシュ付きダウンロード、投影、ヘックスグリッド、原子的 JSON、ソース基底
  sources/           アメリカのデータソースごとに 1 モジュール（fetch → interim）
  build/             アメリカのデータをヘックスグリッドに載せるビルダー → web/data
  check.py           docs/DATA_CONTRACTS.md に対して web/data を検証
  region.py          regions/*/ のスクリプトを振り分けるディスパッチャ
  site.py            共有エンジンと各領域を _site/ に組み立てる
web/                 アメリカのサイト：上流 usaciv エンジン + アメリカのデータ
engine/              地域サイト用の共有ブラウザエンジン（データなし）
regions/<id>/        1 地域：build/fetch スクリプト、web/data、web/overrides、README
docs/                DATA_CONTRACTS.md、地域のメモ
tests/               標準ライブラリのみの unittest
tools/               一度きりの取り込み/補助スクリプト（実行時には不要）
.github/workflows/   GitHub Pages のビルド + デプロイ
```

地域サイトは 1 つの共有 `engine/` から組み立てます。各領域が提供するのは、生成した
`web/data/` と、エンジンと異なるファイル（`web/overrides/`。`index.html`、`js/i18n.js`、
`js/format.js` など）だけです。これにより JavaScript のコピーが 10 個リポジトリに残りません。

データの流れは常に **source → interim → builder → web/data** です。ソースはヘックスも UI も
知りません。ビルダーが出力を共有の Albers 等面積ヘックスグリッドに載せ、`check` がゲートに
なります。ブラウザ側には小さなアプリ API があり、都市ビュー、顧問、地図レイヤーはその上に
構築されています。地域のオーバーライドも同じ API を使います。詳しくは
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md) を参照してください。

## データの再構築

生のダウンロードは共有の `data/raw/` キャッシュに置かれます（未コミット）。アメリカの
パイプラインと地域パイプラインは同じキャッシュと同じ `sources → build` の考え方を使いますが、
地域スクリプトは現時点では独立しています（[`regions/README.md`](../../regions/README.md) を参照）。

```bash
uv run python -m pipeline all                                  # アメリカ、約 500 MB のダウンロード
uv run --group regions python -m pipeline region all uk        # イギリス
```

公開地域の生成 JSON はすべてコミット済みなので、新しく clone してもダウンロードなしで配信・
デプロイできます。

## ライセンス

- **コード：** MIT。[`LICENSE`](../../LICENSE) を参照。上流の告知と usaciv のライセンスは
  [`NOTICE.md`](../../NOTICE.md) と [`LICENSES/`](../../LICENSES/) にあります。
- **データ：** 各公開元のライセンスに従います。多くは表示が必要で、一部の集計は CC BY-SA です。
  完全な一覧は [`NOTICE.md`](../../NOTICE.md) にあります。
- **中国：** プロトタイプとして公開。地図審査なし。DataV 由来の形状はメンテナーの判断で
  含まれています。[`NOTICE.md`](../../NOTICE.md) を参照。

## コントリビュート

セットアップ、データ規則、PR の期待事項は [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
（[日本語](CONTRIBUTING.ja.md)）、地域の契約は [`regions/README.md`](../../regions/README.md) を
参照してください。PR を開く前に：

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

中国に関する変更は、デプロイ前に [`NOTICE.md`](../../NOTICE.md) に照らして確認してください。

## クレジット

Andrej Karpathy による [**usaciv**](https://karpathy.ai/usaciv/)（MIT）を基にしています。
地域パイプラインは XSingularity のローカルな `chinaciv` プロトタイプから発展しました。
データのクレジットは [`NOTICE.md`](../../NOTICE.md) と各サイトの年鑑に記載されています。

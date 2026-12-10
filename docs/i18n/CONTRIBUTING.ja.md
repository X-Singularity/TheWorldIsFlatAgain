[すべての言語 / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# コントリビュート

協力ありがとうございます。TheWorldIsFlatAgain は公開データから作る静的なビジュアライザー群
です。ブラウザは素の ES Modules と Canvas 2D、パイプラインは Python です。npm もブラウザの
ビルド手順もありません。

> これは英語版 CONTRIBUTING の翻訳です。内容が異なる場合は英語版が優先されます。

## セットアップ

[uv](https://docs.astral.sh/uv/) が必要です。適切な Python（3.11+）を自動で取得します。

```bash
uv sync                                  # エンジン + アメリカのパイプライン：標準ライブラリのみ
uv run --group regions …                 # 地域のパイプライン（pandas、numpy、shapely、h3、pypinyin、rasterio）
uv run --group regions --group landcover …   # 任意：土地被覆のダウンロード/再サンプリング
```

## 実行とテスト

```bash
uv run python -m unittest discover -s tests   # 180 以上のテスト、標準ライブラリのみ
uv run python -m pipeline check               # アメリカのデータ品質ゲート（FAIL で終了コード 1）
uv run python -m pipeline serve               # アメリカのサイト
uv run python -m pipeline site build          # 公開地域すべて → _site/
uv run python -m pipeline site serve          # ランディングページ + 公開地域すべて
```

## データの規則

- `data/raw/` は全地域で共有するダウンロードキャッシュです。**コミットしないでください。**
  既存のキャッシュを再ダウンロードせずに使うには、シンボリックリンクを張ります：
  `ln -s /path/to/raw data/raw`。
- 公開地域は生成した `regions/<id>/web/data/*.json` をコミットします。
- **中国はプロトタイプとして公開されています。** 生成データはコミット済みです。データや
  デプロイを変更する前に [`NOTICE.md`](../../NOTICE.md) を読んでください。DataV 由来の形状を
  含み、地図審査を受けていません。
- 各データ源のクレジットをサイトの `NOTICE.md` とアプリ内の年鑑に残してください。CC BY の
  素材は表示が必要で、CC BY-SA の集計は同じライセンスで共有します。コードは MIT ですが、
  データはそうではありません。
- ビルドは決定的であるべきです。同じキャッシュで 2 回実行したら同一のファイルになる必要が
  あります。出力を変えるような順序不定の set/dict 反復は避けてください。

## 地域の追加

契約は [`regions/README.md`](../../regions/README.md) を参照してください。要するに、
`regions/<id>/` を作り、独立した `build_<id>.py`、`region.json`（`site_title` と
`default_lang` がページタイトルと UI 言語を決めます）、`web/data/` の生成データ、そして
共有エンジンと異なるファイルを `web/overrides/` に置きます。その後：

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # ローカル確認、デプロイなし
uv run python -m unittest discover -s tests
```

## プルリクエスト

- 1 つの PR には 1 つの関心事を。新しい地域は 1 つの PR でかまいません。
- テストと `site build` を実行し、見た目の変更にはスクリーンショットを添えてください。
- 既定の `SITE_BASE_URL` は変更しないでください。fork 側が組み立て時に上書きします。
- データ源やライセンスの変更は明記してください。

コードを貢献することで、あなたはそれを MIT ライセンスの下で提供することに同意したものと
みなされます。データの貢献は、その公開元のライセンスを保つ必要があります。

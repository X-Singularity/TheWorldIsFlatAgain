[所有语言 / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# 贡献

感谢参与。TheWorldIsFlatAgain 是一组用公开数据构建的静态可视化：浏览器端是纯 ES Modules
与 Canvas 2D，管线是 Python。没有 npm，也没有浏览器构建步骤。

> 本文是英文 CONTRIBUTING 的译本。如有出入，以英文版为准。

## 安装

需要 [uv](https://docs.astral.sh/uv/)；它会自动获取合适的 Python（3.11+）。

```bash
uv sync                                  # 引擎 + 美国管线：仅标准库
uv run --group regions …                 # 区域管线（pandas、numpy、shapely、h3、pypinyin、rasterio）
uv run --group regions --group landcover …   # 可选：土地覆盖下载/重采样
```

## 运行与测试

```bash
uv run python -m unittest discover -s tests   # 180+ 个测试，仅标准库
uv run python -m pipeline check               # 美国数据质量门禁（FAIL 时退出 1）
uv run python -m pipeline serve               # 美国站点
uv run python -m pipeline site build          # 所有公开区域 → _site/
uv run python -m pipeline site serve          # 落地页 + 所有公开区域
```

## 数据规则

- `data/raw/` 是所有区域共享的下载缓存。**不要提交它。** 想复用已有缓存而不重新下载，
  可以做软链：`ln -s /path/to/raw data/raw`。
- 公开区域提交生成的 `regions/<id>/web/data/*.json`。
- **中国以原型方式部署。** 其生成数据已提交。修改数据或部署前请阅读
  [`NOTICE.md`](../../NOTICE.md)：其中包含 DataV 派生几何，且未审图。
- 在站点的 `NOTICE.md` 与应用内年鉴中保留每个来源的署名。CC BY 材料需要署名；CC BY-SA
  汇编保持同协议共享。代码是 MIT；数据不是。
- 构建应当确定性：同一份缓存跑两次必须得到完全相同文件。避免会改变输出的无序 set/dict 迭代。

## 新增区域

契约见 [`regions/README.md`](../../regions/README.md)。简言之：创建 `regions/<id>/`，包含
独立的 `build_<id>.py`、`region.json`（`site_title` 与 `default_lang` 驱动页面标题和界面
语言）、`web/data/` 下的生成数据，以及与共享引擎不同的文件放在 `web/overrides/`。然后：

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # 本地预览，不部署
uv run python -m unittest discover -s tests
```

## Pull Request

- 每个 PR 只做一件事；新增一个区域可以是一个 PR。
- 运行测试与 `site build`；可见改动请附截图。
- 不要修改默认 `SITE_BASE_URL`；fork 在装配时覆盖它。
- 明确说明数据源或许可变更。

提交代码即表示你同意以 MIT 许可证贡献代码；数据贡献必须保留其发布者的许可证。

[所有语言 / All languages](README.md) · [English README](../../README.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**把真实世界做成策略游戏。**

一组静态可视化（不是游戏）：把真实的国家和地区画成回合制 4X 地图——由高程与土地覆盖着色
的六边形地形、带产出横幅的城市、资源、基础设施、镜头（Lenses）、城市视图和顾问团。每个
数字都能在应用内的**年鉴（Almanac）**中追溯到公开来源。

一套共享的浏览器引擎，每个区域一条 Python 数据管线。浏览器端是纯 ES Modules 与 Canvas 2D——
没有框架、没有 npm、没有构建步骤。数据由 Python 管线从公开来源下载并缓存构建。

**在线：** <https://x-singularity.github.io/TheWorldIsFlatAgain/> —— 由内置的 GitHub Pages
工作流从 `main` 部署。

> **中国以原型方式公开部署。** 生成的地图数据已提交并提供访问，但包含阿里云 DataV 的
> 地级市几何（仅授权本地原型使用），且未经过审图（审图号）；边界不是官方画法。请把它当作
> 技术演示，而非官方地图。见 [`NOTICE.md`](../../NOTICE.md)。

> 本文是英文 README 的译本。如有出入，以英文版为准。


**世界总图：** [打开地图](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) —— 175 个国家与 20 个区域站点汇聚在一张Winkel Tripel 投影地图上。源码见 [`world/`](../../world/)；用 `uv run python tools/build_world.py` 重建。

**签证指南：** [打开指南](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) —— 按签证地区整理的官方入口、常见类别、办理步骤、材料清单和注意事项（MVP：美国、加拿大、英国、欧盟申根、澳大利亚、新西兰、日本、韩国）。源码见 [`visa/`](../../visa/)。

美国指南的“扩展资料”另附 [VisitTheUSA PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf)。

**规划自测：** [打开自测](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) —— 在浏览器本地按年龄、学历、语言、经验和预算，为加拿大、澳大利亚、英国筛选留学/工作/技术移民/家庭团聚路径；不是资格评估或法律意见，答案不上传。

**最新发布：** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) —— v0.5.x：世界总图、175 国覆盖、移动端优化与 China 官方天地图底图；发布附件包含整站与源码 zip。

## 区域

| id | 区域 | 状态 | 站点 |
|---|---|---|---|
| `us` | 美国 | 公开 | 由 `pipeline/` → `web/` 构建 |
| `ca` | 加拿大 | 公开 | `regions/ca/` |
| `uk` | 英国 | 公开 | `regions/uk/` |
| `eu` | 欧盟申根签 | 公开 | `regions/eu/` |
| `eur` | 欧洲其他 | 公开 | `regions/eur/` |
| `au` | 澳大利亚 | 公开 | `regions/au/` |
| `nz` | 新西兰 | 公开 | `regions/nz/` |
| `pac` | 太平洋岛国 | 公开 | `regions/pac/` |
| `jp` | 日本 | 公开 | `regions/jp/` |
| `kr` | 韩国 | 公开 | `regions/kr/` |
| `hkmotw` | 台港澳（暂停） | 暂停 | — |
| `china` | 中国 | 公开（原型） | `regions/china/` |
| `lac` | 拉美与加勒比（含福克兰群岛） | 公开 | `regions/lac/` |
| `me` | 中东与高加索 | 公开 | `regions/me/` |
| `afr` | 非洲（54 国，774 个一级区域） | 公开 | `regions/afr/` |
| `sas` | 南亚（8 国，142 个一级区域） | 公开 | `regions/sas/` |
| `sea` | 东南亚（11 国，东盟十国加东帝汶） | 公开 | `regions/sea/` |
| `cas` | 中亚（5 国，47 个一级区域） | 公开 | `regions/cas/` |
| `rus` | 俄罗斯、白俄罗斯与乌克兰 | 公开 | `regions/rus/` |
| `mng` | 蒙古（22 个一级区域） | 公开 | `regions/mng/` |

## 快速开始

需要 [uv](https://docs.astral.sh/uv/)；它会自动获取合适的 Python（3.11+）。

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# 美国站点（已提交的数据足够）：
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# 一个落地页，每个公开区域一个子路径：
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` 和装配后的每个 `_site/<region>/` 都是自包含的静态站点：可上传到任意静态托管，
也可以让内置的 GitHub Pages 工作流在每次推送到 `main` 时自动部署。

## 命令

```bash
# 美国管线（仅标准库）
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # 数据质量门禁；FAIL 时退出码 1
uv run python -m pipeline serve                 # 提供 web/

# 区域管线（需要 pandas/numpy/shapely/h3/pypinyin）
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# 站点
uv run python -m pipeline site build            # 所有公开区域 → _site/
uv run python -m pipeline site build uk china   # 指定区域，用于本地预览
uv run python -m pipeline site serve --port 8765
```

装配时会用 `SITE_BASE_URL` 重写每个页面的 canonical / `og:url` / `og:image`
（默认是本仓库的 Pages 地址）。发布 fork 时请设置它：

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## 目录结构

```
pipeline/            共享引擎 + 美国管线
  core/              缓存下载、投影、六边形网格、原子 JSON、来源基类
  sources/           每个美国数据源一个模块（fetch → interim）
  build/             把美国数据放到六边形网格上的构建器 → web/data
  check.py           按 docs/DATA_CONTRACTS.md 校验 web/data
  region.py          regions/*/ 脚本的调度器
  site.py            把共享引擎与各区域装配进 _site/
web/                 美国站点：上游 usaciv 引擎 + 美国数据
engine/              区域站点共享的浏览器引擎（无数据）
regions/<id>/        一个区域：构建/下载脚本、web/data、web/overrides、README
docs/                DATA_CONTRACTS.md、区域说明
tests/               仅标准库的 unittest 测试
tools/               一次性导入/辅助脚本（运行时不使用）
.github/workflows/   GitHub Pages 构建 + 部署
```

区域站点由同一个共享 `engine/` 装配：每个区域只贡献自己生成的 `web/data/` 和与引擎不同的
文件（`web/overrides/`，例如 `index.html`、`js/i18n.js`、`js/format.js`）。这样仓库里不会
出现十份重复的 JavaScript。

数据流始终是 **source → interim → builder → web/data**。数据源不关心六边形或 UI；构建器把
输出放到共享的 Albers 等面积六边形网格上；`check` 是门禁。浏览器端有一个小型应用 API，
城市视图、顾问和图层都建立在它之上——区域覆盖文件也用同一套 API。见
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md)。

## 重建数据

原始下载存放在共享的 `data/raw/` 缓存中（不入库）。美国管线与区域管线使用同一份缓存和相同的
`sources → build` 思路，不过区域脚本目前仍是独立的（见 [`regions/README.md`](../../regions/README.md)）。

```bash
uv run python -m pipeline all                                  # 美国，约 500 MB 下载
uv run --group regions python -m pipeline region all uk        # 英国
```

每个公开区域的生成 JSON 都已提交，因此全新克隆无需下载即可服务和部署。

## 许可

- **代码：** MIT。见 [`LICENSE`](../../LICENSE)；上游声明与 usaciv 许可证在
  [`NOTICE.md`](../../NOTICE.md) 与 [`LICENSES/`](../../LICENSES/)。
- **数据：** 各发布者自己的许可。许多要求署名；部分汇编为 CC BY-SA。完整表格见
  [`NOTICE.md`](../../NOTICE.md)。
- **中国：** 以原型方式部署；未审图，DataV 派生几何按维护者自担风险包含在内。见
  [`NOTICE.md`](../../NOTICE.md)。

## 贡献

安装、数据规则和 PR 要求见 [`CONTRIBUTING.md`](../../CONTRIBUTING.md)（[简体中文](CONTRIBUTING.zh-Hans.md)），
区域契约见 [`regions/README.md`](../../regions/README.md)。提交 PR 前：

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

中国相关改动在部署前须对照 [`NOTICE.md`](../../NOTICE.md) 审核。

## 致谢

基于 Andrej Karpathy 的 [**usaciv**](https://karpathy.ai/usaciv/)（MIT）构建。区域管线源自
XSingularity 的本地 `chinaciv` 原型。数据来源逐一列在 [`NOTICE.md`](../../NOTICE.md) 和各站点
的年鉴中。

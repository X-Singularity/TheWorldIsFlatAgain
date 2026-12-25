**语言：** **简体中文** · [English](docs/i18n/README.en.md) · [日本語](docs/i18n/README.ja.md) · [Français](docs/i18n/README.fr.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**把真实世界做成策略游戏，全部基于真实数据。**

[![Pages](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/pages.yml/badge.svg)](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/pages.yml)
[![Live check](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/live-check.yml/badge.svg)](https://github.com/X-Singularity/TheWorldIsFlatAgain/actions/workflows/live-check.yml)
[![Release](https://img.shields.io/github/v/release/X-Singularity/TheWorldIsFlatAgain?label=release)](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest)

![以六边形策略地图形式绘制的美国，带城市横幅、州名和地形](docs/images/hero.jpg)

一组静态可视化（不是游戏）：把真实的国家和地区画成回合制 4X 地图——由高程与土地覆盖着色
的六边形地形、带产出横幅的城市、资源、基础设施、镜头（Lenses）、城市视图和顾问团。每个
数字都能在应用内的**年鉴（Almanac）**中追溯到公开来源。

一套共享的浏览器引擎，每个区域一条 Python 数据管线。浏览器端是纯 ES Modules 与 Canvas 2D——
没有框架、没有 npm、没有构建步骤。数据由 Python 管线从公开来源下载并缓存构建。当前构建覆盖
175 个国家、19 个已部署区域站点（另加暂停的台港澳类别），以及 `/world/` 世界总图索引。

**在线：** <https://x-singularity.github.io/TheWorldIsFlatAgain/> —— 由内置的 GitHub Pages
工作流从 `main` 部署。

**最新发布：** [Releases 与附件](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest)
—— v0.5.x：签证地区布局（19 个已部署站点 + 暂停的台港澳）、Winkel Tripel 世界总图、23 个双语
签证申请指南（美国指南附 VisitTheUSA PDF 扩展资料）、本地版留学/移民规划自测、中文化的区域通用年鉴与项目 slogan。发布附件包含
发布附件拆分为 `theworldisflatagain-site.zip`（整站，不含大 PDF）、`theworldisflatagain-source.zip`（源码）
和 `VisitTheUSA.pdf`（美国指南扩展资料）；将 PDF 放入解压后站点的 `visa/files/` 即可离线打开该链接。

**世界总图：** [打开地图](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) ——
175 个国家与签证地区可视化汇聚在一张 Winkel Tripel 地图上。支持滚轮/双指缩放、拖动平移、搜索
国家或区域，点击可进入对应站点。源码见 [`world/`](world/)；用 `uv run python tools/build_world.py`
重建。

**签证指南：** [打开指南](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) ——
面向中国大陆居民的签证地区官方入口、适用条件、常见类别、办理步骤、办理时间线倒推（可导出 `.ics` 日历）、按目的/人群快速筛选（支持 `/visa/?tag=study` 等直达）、2–3 个目的地并排对比（`?compare=ca,uk`，可复制/打印）、页内目录与跨指南搜索、材料清单（可本地勾选、打印/导出 txt/Markdown/HTML，并可与易签宝共享 JSON 备份/恢复）、费用/审理时间提示、入境后事项和 FAQ（MVP：美国、
加拿大、英国、欧盟申根、澳大利亚、新西兰、日本、韩国、香港、新加坡、马来西亚、泰国、阿联酋、印度尼西亚、越南、菲律宾、土耳其、柬埔寨、斯里兰卡、马尔代夫、尼泊尔、老挝，另含中国护照与出入境证件指南；美国指南包含 2027 展会/会议签证支持信参考、行政审核（221(g)）说明与在读学生准假证明模板；美/加/英/欧盟申根/澳/新/日/韩指南提供结构化「深度服务：申请策略与材料主线」）。美国指南的“扩展资料”另附
[VisitTheUSA PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf)；
见 [`visa/files/`](visa/files/)，源码见 [`visa/`](visa/)。另有本地版[填表资料卡与参考](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/form.html)：在浏览器本地整理护照/联系方式/工作/行程，生成美/加/英/欧盟申根/澳/新/日/韩填表参考并做一致性自查，可复制/打印/导出，不上传，并支持本地解析护照 TD3 机读区（MRZ）校验后确认写入资料卡；[本地证件扫描与 PDF 整理](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/scan.html)支持选图/拍照、旋转裁边、压缩并合并导出多页 PDF 或图片；[面谈与递签问答准备](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/interview.html)按目的地/目的整理常见问题、回答框架并本地记录回答要点；[行程单/说明信/在职准假模板](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/letters.html)可由本地资料卡预填并生成英文行程单、签证说明信与在职准假证明草稿；[签证准备中心](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/prepare.html)汇总本地资料卡/清单/时间线/面谈/文书进度并给出下一步建议；[申请状态与预约追踪](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/status.html)记录申请阶段、预约/递交/补件/出结果日期并导出 `.ics` 日历。首页地区卡片、世界总图图例和易签宝卡片会显示对应签证指南的更新日期。

**易签宝：** [打开签证助手](https://x-singularity.github.io/TheWorldIsFlatAgain/yqbao/) ——
可安装到主屏幕的移动端优先 PWA：搜索 23 个目的地指南、勾选材料清单、倒推办理时间线（可导出 `.ics` 日历）、2–3 个目的地并排对比、查看规划路径并收藏到“我的申请”，首页与“我的申请”显示准备进度、目标日期倒计时和下一节点，并提供安装引导、新版本刷新提示与离线状态提示。应用复用 `/visa/` 的数据与本地存储键，收藏、勾选和时间线只保存在当前浏览器，可离线加载；不属于官方服务，也不构成法律建议。源码与数据键说明见 [`yqbao/`](yqbao/)。

**地区大学排名：** 各地区地图顶部新增“大学”入口，打开年鉴即可查看该地区位于 QS World
University Rankings 2027 全球前 100 的大学名单、排名、城市与官方链接；数据快照与重建脚本见
[`universities/`](universities/)。

**规划自测：** [打开自测](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) ——
在浏览器本地按年龄、学历、语言、经验和预算（含毕业后工签与长期居留路径），为加拿大、澳大利亚、英国、欧盟申根、新西兰、日本、韩国、美国、香港、新加坡筛选留学/工作/技术移民/
家庭团聚路径。结果只指向官方页面，不构成资格评估或法律意见；答案不会离开浏览器。结果可复制或本地导出为 txt/Markdown/HTML 并打印摘要。

> **中国以原型方式公开部署。** 生成的地图数据已提交并提供访问，但包含阿里云 DataV 的
> 地级市几何（仅授权本地原型使用），且未经过审图（审图号）；边界不是官方画法。请把它当作
> 技术演示，而非官方地图。见 [`NOTICE.md`](NOTICE.md)。`/china/official/` 合规视图只展示
> 官方天地图底图（无自定义边界），需要在 `TIANDITU_KEY` secret 中配置浏览器 key。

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

## 截图

| 英国（EN） | 欧盟申根区（ZH） |
|---|---|
| ![英国六边形地图](docs/images/screens/uk.jpg) | ![欧盟申根区六边形地图](docs/images/screens/eu.jpg) |

| 签证指南（ZH） | 规划自测（ZH） |
|---|---|
| ![签证指南页面](docs/images/screens/visa.jpg) | ![规划自测页面](docs/images/screens/plan.jpg) |

| 世界总图（ZH） | 日本（ZH） |
|---|---|
| ![区域地图世界总览](docs/images/screens/world.jpg) | ![日本六边形地图](docs/images/screens/jp.jpg) |

| 澳大利亚（ZH） | 加拿大（ZH） |
|---|---|
| ![澳大利亚六边形地图](docs/images/screens/au.jpg) | ![加拿大六边形地图](docs/images/screens/ca.jpg) |

| 非洲（EN） | 中国（原型，ZH） |
|---|---|
| ![非洲六边形地图](docs/images/screens/afr.jpg) | ![中国六边形地图](docs/images/screens/china.jpg) |

| 中东与高加索（ZH） | 拉美与福克兰群岛（ZH） |
|---|---|
| ![中东与高加索六边形地图](docs/images/screens/me.jpg) | ![拉美与福克兰群岛六边形地图](docs/images/screens/lac.jpg) |

| 蒙古（ZH） | 新西兰（ZH） |
|---|---|
| ![蒙古六边形地图](docs/images/screens/mng.jpg) | ![新西兰六边形地图](docs/images/screens/nz.jpg) |

## 双语名称

区域站点同时提供中文和英文名称。`EN` 切换（或 `?lang=en`）会切换区域、城市和镜头名称、顶栏
区域名、K/M/B/T 数字单位以及年鉴中的国家/来源说明；`?lang=zh` 保留中文名称和万/亿/万亿单位；
较长的地形/覆盖规则表在两种语言下仍为英文。

## 快速开始

需要 [uv](https://docs.astral.sh/uv/)；它会自动获取合适的 Python（3.11+）。

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# 美国站点（已提交的数据足够）：
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# 一个落地页，每个公开区域一个子路径，加上 /world/、/visa/ 和 /china/official/：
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

# 世界总图数据与发布 zip
uv run python tools/build_world.py
uv run python -m pipeline package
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
world/               独立世界总图页面 + 已提交的 Winkel Tripel SVG 数据
visa/                签证指南 + 规划自测 + guides/plan JSON + VisitTheUSA PDF
yqbao/               易签宝 PWA（首页/指南/我的申请/规划/更多 + manifest + service worker）
docs/                DATA_CONTRACTS.md、china-compliance.md、区域说明
tests/               仅标准库的 unittest 测试
tools/               导入/构建/下载辅助脚本（world、admin-1、打包；运行时不使用）
.github/workflows/   GitHub Pages 构建 + 部署
```

区域站点由同一个共享 `engine/` 装配：每个区域只贡献自己生成的 `web/data/` 和与引擎不同的
文件（`web/overrides/`，例如 `index.html`、`js/i18n.js`、`js/format.js`）。这样仓库里不会
出现几十份重复的 JavaScript。

数据流始终是 **source → interim → builder → web/data**。数据源不关心六边形或 UI；构建器把
输出放到共享的 Albers 等面积六边形网格上；`check` 是门禁。浏览器端有一个小型应用 API，
城市视图、顾问和图层都建立在它之上——区域覆盖文件也用同一套 API。见
[`docs/DATA_CONTRACTS.md`](docs/DATA_CONTRACTS.md)。

## 重建数据

原始下载存放在共享的 `data/raw/` 缓存中（不入库）。美国管线与区域管线使用同一份缓存和相同的
`sources → build` 思路，不过区域脚本目前仍是独立的（见 [`regions/README.md`](regions/README.md)）。

```bash
uv run python -m pipeline all                                  # 美国，约 500 MB 下载
uv run --group regions python -m pipeline region all uk        # 英国
uv run python regions/_locale/apply_names.py                   # 填充中英文名称
uv run python tools/build_world.py                             # 世界总图数据
uv run python tools/fetch_admin1_10m.py                        # 共享 admin-1 数据源
uv run python tools/check_links.py --json link-check-report.json --history link-check-history.json --summary link-check-summary.md
```

每周的 **Link check** 工作流会运行 `tools/check_links.py`，写入运行摘要并上传报告/历史附件；
出现 404/410 死链时由 `tools/link_check_issue.py` 自动创建或更新一个固定 Issue，链接恢复后自动关闭。

每个公开区域的生成 JSON 都已提交（`world/`、`visa/` 也已提交），因此全新克隆无需下载即可
服务和部署。

## 许可

- **代码：** MIT。见 [`LICENSE`](LICENSE)；上游声明与 usaciv 许可证在
  [`NOTICE.md`](NOTICE.md) 与 [`LICENSES/`](LICENSES/README.md)。
- **数据：** 各发布者自己的许可。许多要求署名；部分汇编为 CC BY-SA。完整表格见
  [`NOTICE.md`](NOTICE.md)。
- **中国：** 以原型方式部署；未审图，DataV 派生几何按维护者自担风险包含在内。见
  [`NOTICE.md`](NOTICE.md)。

## 贡献

安装、数据规则和 PR 要求见 [`CONTRIBUTING.md`](CONTRIBUTING.md)，
区域契约见 [`regions/README.md`](regions/README.md)。提交 PR 前：

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

中国相关改动在部署前须对照 [`NOTICE.md`](NOTICE.md) 审核。

## 变更记录

见 [`CHANGELOG.md`](CHANGELOG.md) 了解 v0.5.x（签证地区布局、Winkel Tripel 世界总图、双语
签证指南、规划自测、中文化的区域通用年鉴和项目 slogan）及更早里程碑。发布附件见
[releases 页面](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases)。

## 致谢

基于 Andrej Karpathy 的 [**usaciv**](https://karpathy.ai/usaciv/)（MIT）构建。区域管线源自
XSingularity 的本地 `chinaciv` 原型。数据来源逐一列在 [`NOTICE.md`](NOTICE.md) 和各站点
的年鉴中。

## ⭐ Star History

<a href="https://www.star-history.com/?repos=X-Singularity%2FTheWorldIsFlatAgain&type=date&legend=top-left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=X-Singularity/TheWorldIsFlatAgain&type=date&theme=dark&legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=X-Singularity/TheWorldIsFlatAgain&type=date&legend=top-left" />
    <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=X-Singularity/TheWorldIsFlatAgain&type=date&legend=top-left" />
  </picture>
</a>

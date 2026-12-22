// Bilingual overlay for the vendored usaciv site.
//
// The upstream project has no i18n layer: every label is hard-coded English.
// Rather than fork every template (and fight upstream updates), this file
// translates the rendered DOM in place. It handles text nodes plus the
// placeholder/title/aria-label/alt attributes, and a MutationObserver covers
// panels that render later. `?lang=zh|en` (or the in-app toggle) selects the
// language; unknown text is left untouched, so data and proper nouns stay in
// their source language.
//
// Scope: navigation, maps/lenses, search, help, share, region panels,
// advisor and city-view labels. The Almanac's prose is translated; data
// tables and long source notes may stay in their source language.
(() => {
  "use strict";

  const KEY = "usaciv.lang";
  const qp = new URLSearchParams(location.search).get("lang");
  const stored = localStorage.getItem(KEY);
  let lang = qp === "zh" || qp === "en" ? qp : stored === "zh" || stored === "en" ? stored : "zh";
  if (qp === "zh" || qp === "en") localStorage.setItem(KEY, qp);

  const DICT = {
    // Top bar / national yields
    "Turn": "年份",
    "Population": "人口",
    "Unemployment": "失业率",
    "Unemployment rate": "失业率",
    "Food": "食物",
    "Production": "生产",
    "Gold": "金币",
    "Gold (GDP)": "金币（GDP）",
    "Science": "科技",
    "Culture": "文化",
    "Residents (ACS B01003).": "常住人口（ACS B01003）。",
    "Unemployed ÷ civilian labour force (ACS B23025).": "失业人口 ÷ 民用劳动力（ACS B23025）。",

    // Lenses
    "Income": "收入",
    "Home value": "房屋价值",
    "Poverty": "贫困率",
    "Median age": "年龄中位数",
    "Born abroad": "海外出生",
    "Degrees": "学历",
    "Broadband": "宽带",
    "Commute": "通勤",
    "Homeowners": "自有住房率",
    "Uninsured": "无医保",
    "Forest": "森林",
    "Farmland": "农田",
    "Built-up": "建成区",
    "Faith": "信仰",
    "Largest tradition": "最大宗教传统",
    "Wellbeing": "福祉",
    "Disasters": "灾害",
    "Veterans": "退伍军人",
    "Density": "人口密度",

    // Lens dock / legend
    "Resources": "资源",
    "Map": "地图",
    "Terrain": "地形",
    "Lenses": "镜头",
    "All lenses (L cycles)": "全部镜头（L 循环）",
    "Back to terrain": "返回地形",
    "Base map": "底图",
    "Click a category to show only it": "点击分类只显示该分类",
    "Close lens picker": "关闭镜头选择器",
    "Details": "详情",
    "Escape": "Esc",
    "Hover or drag the scale to show only that range": "悬停或拖动刻度只显示该范围",
    "Other": "其他",
    "Show the full legend": "显示完整图例",
    "Turn the lens off (back to terrain)": "关闭镜头（返回地形）",
    "Higher is better": "越高越好",
    "Higher is worse": "越低越好",
    "no data": "无数据",
    "adherents per 100 residents": "每 100 名居民的信徒",
    "all values": "全部数值",

    // Map layers menu
    "Roads": "道路",
    "Railroads": "铁路",
    "Ports & airports": "港口与机场",
    "Military": "军事",
    "Wonders": "奇观",
    "Trade routes": "贸易路线",
    "Interstates and major highways (Natural Earth, as map art)": "州际公路与主要公路（Natural Earth，地图美术）",
    "Main and secondary rail lines (Natural Earth, as map art)": "主要与次要铁路（Natural Earth，地图美术）",
    "USACE principal ports by tonnage, FAA primary and cargo airports": "USACE 按吨位排名的主要港口，FAA 主要与货运机场",
    "DoD installations as forts, the largest ranges as restricted ground": "国防部设施（堡垒）与最大靶场（限制区）",
    "Most-visited parks, top research universities and curated landmarks": "访问量最高的公园、顶尖研究型大学与精选地标",
    "The 40 largest freight flows between states (FAF5 estimates)": "各州间最大的 40 条货运流（FAF5 估计）",
    "Switch the road, rail and site art on or off from the": "在",
    "menu.": "菜单中开关道路、铁路与设施图层。",

    // Search
    "Search": "搜索",
    "Search cities & states": "搜索城市与地区",
    "State": "地区",
    "City": "城市",
    "Metro": "城市",
    "County": "区县",

    // Share
    "Share this view": "分享此视图",
    "Copy link": "复制链接",
    "Download image": "下载图片",
    "Link copied to the clipboard": "链接已复制到剪贴板",
    "Copy this link:": "复制此链接：",
    "Drawing the map…": "正在绘制地图…",
    "Could not create the image in this browser.": "无法在此浏览器中生成图片。",
    "Link to this view": "当前视图链接",

    // Help
    "Controls": "操作",
    "Move": "移动",
    "Explore": "探索",
    "Panels": "面板",
    "Pan the map": "平移地图",
    "Zoom in and out": "放大 / 缩小",
    "Zoom in on a spot": "放大到某处",
    "Pinch to zoom, drag to pan (touch)": "双指缩放，拖动平移（触屏）",
    "Click or drag to jump": "点击或拖动跳转",
    "Open the city screen": "打开城市详情",
    "Open that state": "打开该地区",
    "Search cities and states": "搜索城市与地区",
    "Next / previous lens": "下一个 / 上一个镜头",
    "Show only that range": "只显示该范围",
    "Show or hide resources": "显示或隐藏资源",
    "This help": "本帮助",
    "Close help, search, Almanac, then the panel": "关闭帮助、搜索、年鉴，然后关闭面板",
    "Every number traces back to public data: open the Almanac for sources.": "所有数字都可追溯到公开数据：在年鉴中查看来源。",
    "The link in the address bar always reopens this exact view.": "地址栏链接始终可重新打开当前视图。",
    "Based on usaciv by Andrej Karpathy (MIT).": "基于 Andrej Karpathy 的 usaciv（MIT）。",

    // City / state panels
    "Yields": "产出",
    "Yields · rank among states": "产出 · 地区排名",
    "Districts · where people work": "分区 · 人们工作的地方",
    "Top industries · where people work": "主要行业 · 人们工作的地方",
    "Amenities & Housing": "宜居与住房",
    "National capital": "首都",
    "Biggest cities": "最大城市",
    "Data": "数据",
    "Close (Esc)": "关闭 (Esc)",
    "Close panel (Esc)": "关闭面板 (Esc)",
    "No industry data.": "无行业数据。",
    "No metro or micro areas in this state's data.": "该地区数据中没有大都市或小都市区。",
    "State statistics are not in this data build (states.json is missing).": "此数据版本缺少地区统计（states.json）。",
    "Rent ÷ income": "租金 ÷ 收入",
    "value ▲ US value": "数值 ▲ 美国均值",
    "not measured": "未测量",
    "Rank among the": "在",
    "mapped states (1 = largest)": "个已映射地区中排名（1 = 最大）",

    // City view
    "Open City View": "打开城市视图",
    "Standout citizens": "突出居民",
    "How districts are chosen": "分区如何划定",
    "District data is not available.": "暂无分区数据。",
    "The citizen mix is not available.": "暂无居民构成数据。",
    "County table not available.": "暂无县级表格。",
    "No county rows for this metro.": "该都市区无县级数据。",
    "No yearly estimates for this metro.": "该都市区无年度估计。",
    "No industry breakdown for this metro.": "该都市区无行业细分。",
    "No counts for this row.": "该行无计数。",
    "No data.": "无数据。",
    "Member counties": "成员县",
    "Counties of 10,000+ people only (small-county estimates are noisy).": "仅显示人口 1 万以上的县（小县估计噪声较大）。",
    "Metros of 100K+ people.": "仅显示人口 10 万以上的都市区。",
    "Above norm": "高于常态",
    "Affordability table": "负担能力表",
    "Frame on map": "在地图上框选",
    "Most-declared counties": "灾害申报最多的县",
    "Most specialised industries": "最专业化的行业",
    "Contract dollars by county": "各县合同金额",
    "Top partners (any state)": "主要伙伴（任意地区）",
    "Read with care": "谨慎解读",
    "All sources, files and checksums in the Almanac": "年鉴中列出所有来源、文件与校验和",
    "Sources": "来源",
    "Something went wrong drawing this advisor.": "绘制该顾问面板时出错。",
    "The costliest": "最昂贵",

    // Advisors
    "Advisors": "顾问",
    "Your council": "你的议会",
    "Council": "议会",
    "Energy & Resources": "能源与资源",
    "Economy": "经济",
    "People": "人口",
    "Prosperity & Housing": "繁荣与住房",
    "Knowledge": "知识",
    "Land": "土地",
    "Commerce": "商业",
    "Explorer": "探索器",
    "Advisors: explore the data behind the map": "顾问：探索地图背后的数据",

    // Common table / control labels
    "Rank": "排名",
    "Share": "占比",
    "Share of jobs": "岗位占比",
    "Share of U.S. GDP": "占美国 GDP 比例",
    "Workers": "就业者",
    "Jobs": "岗位",
    "Growth": "增长",
    "Per person": "人均",
    "Industry": "行业",
    "LQ": "区位商",
    "Pay": "薪酬",
    "Avg pay": "平均薪酬",
    "None": "无",
    "All": "全部",
    "Clear": "清除",
    "Clear all": "全部清除",
    "Highest": "最高",
    "Lowest": "最低",
    "Heaviest": "最重",
    "Lightest": "最轻",
    "By state": "按地区",
    "Minimum size": "最小规模",
    "Any size": "任意规模",
    "Fastest growing": "增长最快",
    "Largest GDP": "最大 GDP",
    "GDP per person": "人均 GDP",
    "Median household income": "家庭收入中位数",
    "Specialisation": "专业化",
    "Specialisation (chosen industry)": "专业化（所选行业）",
    "Metros": "城市",
    "Rank by": "排序依据",
    "Colour": "颜色",
    "Colour the map by": "地图着色依据",
    "Filter the map": "筛选地图",
    "Chart": "图表",
    "Table": "表格",
    "Spread": "分布",
    "On the map": "地图上",
    "Sites": "地点",
    "Installations": "设施",
    "Ports": "港口",
    "Airports": "机场",
    "Garrison cities": "驻军城市",
    "Ranges and restricted ground": "靶场与限制区",
    "Power by state": "各地区电力",
    "The national power mix": "全国电力结构",
    "Workforce": "劳动力",
    "Workers by industry": "各行业就业者",

    // Section titles
    "Active duty among residents 16+": "16 岁以上居民中的现役军人",
    "Age and immigration": "年龄与移民",
    "Amenities and wellbeing": "宜居与福祉",
    "Armed-forces residents 16+ (ACS 5-year, where they live)": "16 岁以上武装部队居民（ACS 5 年，按居住地）",
    "Degrees and income": "学历与收入",
    "Education": "教育",
    "Explore the data": "探索数据",
    "FEMA's designated areas (counties and tribal areas, including ones off the map)": "FEMA 指定区域（县与部落区域，含地图外区域）",
    "Freight that starts and ends inside the zone": "区域内起止的货运",
    "Freight zones": "货运区",
    "GDP by industry": "各行业 GDP",
    "Generations": "代际",
    "Growth vs output": "增长与产出",
    "How crowded": "拥挤程度",
    "Land inside the boundary (null: no boundary published)": "边界内土地（空值表示未发布边界）",
    "Leading metros": "领先都市区",
    "Metro economies on the map": "地图上的都市区经济",
    "Origins": "来源地",
    "Rent burden by metro": "各都市区租金负担",
    "Roads and rails": "道路与铁路",
    "Share of residents 16+ on active duty": "16 岁以上居民中现役军人占比",
    "Sort by capacity (MW; other units sort last)": "按装机容量排序（MW；其他单位排在最后）",
    "The Science yield": "科技产出",
    "The states' make-up": "各地区构成",
    "Troops and dollars by state": "各地区兵力与国防开支",
    "Veterans among civilians 18+": "18 岁以上平民中的退伍军人",
    "Veterans and troops at home": "退伍军人与本土驻军",
    "What a home costs": "住房成本",
    "What covers the country": "全国土地覆盖",
    "What the symbols mean": "符号含义",
    "Who is growing, who is shrinking": "谁在增长，谁在收缩",
    "Who is offline": "谁未联网",
    "Who specialises in what": "谁擅长什么",
    "Who works the land": "谁在耕作土地",
    "CITY VIEW · METROPOLITAN AREA": "城市视图 · 都市区",
    "City View · Metropolitan area": "城市视图 · 都市区",
    "City View · Micropolitan area": "城市视图 · 微型都市区",
    "District positions are schematic": "分区位置为示意",
    "CITIZENS": "居民",
    "Citizens": "居民",
    "DISTRICTS": "分区",
    "Districts": "分区",
    "Compare": "对比",
    "Employed residents": "就业居民",
    "Median rent / month": "月租金中位数",
    "Rent burden (rent ÷ income)": "租金负担（租金 ÷ 收入）",
    "Member counties": "成员区县",
    "members counties": "成员区县",
    "This metro has no county data.": "该都市区无县级数据。",
    "member counties": "成员区县",
    "Open City View": "打开城市视图",
    "Show GDP circles": "显示 GDP 圆点",
    "Circle area = GDP (at the home zoom)": "圆面积 = GDP（默认缩放）",
    "Almanac": "年鉴",
    "About this map": "关于此地图",
    "United States": "美国",
    "Overall": "整体",
    "States": "地区",
    "Regions": "一级区域",
    "Choose a lens": "选择镜头",
    "Prosperity": "繁荣",
    "Daily life": "日常",
    "Hazards": "风险",
    "Drag": "拖动",
    "Scroll": "滚轮",
    "Double-click": "双击",
    "Two fingers": "双指",
    "Minimap": "小地图",
    "Click city": "点击城市",
    "Click land": "点击陆地",
    "Legend": "图例",
    "Map layers": "地图图层",
    "Every number traces back to public data: open the Almanac for sources. The link in the address bar always reopens this exact view. Based on usaciv by Andrej Karpathy (MIT).":
      "所有数字都可追溯到公开数据：在年鉴中查看来源。地址栏链接始终可重新打开当前视图。基于 Andrej Karpathy 的 usaciv（MIT）。",
    "This is a real-world map, drawn like a strategy game. Nothing is invented: every tile, city and number comes from public data, listed under":
      "这是一张真实世界的地图，像策略游戏一样绘制。没有虚构：每一块地块、城市和数字都来自公开数据，来源列于",
    "How it's built": "如何构建",
    "Drag or arrow keys / WASD to pan · scroll, +/– or double-click to zoom · click a city or a first-level region to open it · / or ⌘K to search · L to cycle lenses · R to show or hide resources · ? for all shortcuts · Esc to close.":
      "拖动或方向键 / WASD 平移 · 滚轮、+/– 或双击缩放 · 点击城市或一级区域查看详情 · / 或 ⌘K 搜索 · L 切换镜头 · R 显示/隐藏资源 · ? 查看全部快捷键 · Esc 关闭。",
    "The address bar always holds a link to what you're looking at (lens, selection and view); use":
      "地址栏始终保存当前视图（镜头、选择与视角）的链接；使用",
    "to copy it or to download a picture.": "复制链接或下载图片。",
    "Median home value": "房屋价值中位数",
    "Median gross rent / mo": "月租金中位数",
    "Health care & social assistance": "医疗与社会援助",
    "Professional, scientific & technical": "专业、科学与技术服务",
    "Educational services": "教育服务",
    "Retail trade": "零售业",
    "Transportation & warehousing": "运输与仓储",
    "Accommodation & food services": "住宿与餐饮",
    "Construction": "建筑业",
    "Manufacturing": "制造业",
    "Finance & insurance": "金融与保险",
    "Other services": "其他服务",
    "Administrative & waste services": "行政与废弃物管理",
    "Public administration": "公共行政",
    "Information": "信息业",
    "Arts, entertainment & recreation": "艺术、娱乐与休闲",
    "Real estate": "房地产",
    "Wholesale trade": "批发业",
    "Utilities": "公用事业",
    "Agriculture, forestry, fishing & hunting": "农业、林业、渔业与狩猎",
    "Management of companies": "企业管理",
    "Mining, quarrying, oil & gas": "采矿、采石、油气",
    "Almanac ›": "年鉴 ›",
    "Districts ›": "分区 ›",
    "Selection closed.": "已关闭选择。",
    "Each advisor opens a dashboard on one part of the real economy. Hover anything to see it on the map; hover the map to find it in the charts; click to drill in.":
      "每位顾问打开一个真实经济某一部分的仪表盘。悬停任意内容可在地图上定位；悬停地图可在图表中找到它；点击可深入查看。",
    "Wealth and work": "财富与工作",
    "People and land": "人口与土地",
    "Defense": "国防",
    "Your own questions": "你自己的问题",
    "Treasurer": "财政官",
    "Steward of the Hearth": "家园管家",
    "Master of Trade": "贸易大师",
    "Minister of Power": "能源大臣",
    "Keeper of the Census": "人口统计官",
    "Royal Scholar": "皇家学者",
    "Keeper of Wonders": "奇观守护者",
    "Surveyor General": "总测量师",
    "General": "将军",
    "Cartographer": "制图师",
    "Who makes what: GDP by industry and the metros that lead it.": "谁在生产什么：各行业 GDP 与领先都市区。",
    "Incomes, home prices, rents and who is being left behind.": "收入、房价、租金，以及谁被落下。",
    "The great freight routes between metros, and the busiest ports and airports.": "都市区之间的主要货运路线，以及最繁忙的港口与机场。",
    "Where the power comes from, and what lies underground.": "电力来自哪里，地下蕴藏什么。",
    "Where people live, where they are moving, how old and how new.": "人们住在哪里、迁往何处，年龄与新老程度。",
    "Degrees, broadband and the science workforce.": "学历、宽带与科技劳动力。",
    "Wonders of the land, faith and wellbeing, and the disasters places endure.": "土地奇观、信仰与福祉，以及各地承受的灾害。",
    "Forest, farmland, desert and city: what covers the country.": "森林、农田、沙漠与城市：什么覆盖着这个国家。",
    "Bases and ranges, troops and defense dollars by state, and where veterans live.": "基地与靶场、各地区兵力与国防开支，以及退伍军人分布。",
    "Slice and dice every number: any level, any columns, any chart.": "切分每一个数字：任意层级、任意列、任意图表。",
    "All figures are public data: Census ACS and population estimates, BEA GDP, BLS QCEW, EIA and MSHA site lists, USGS land cover, DoD installation and spending files, FHWA freight flows, USACE and FAA traffic, NPS visits, NSF research spending, the U.S. Religion Census, CDC PLACES, FEMA and NOAA. Each dashboard lists its sources and caveats at the bottom.":
      "所有数字均为公开数据：Census ACS 与人口估计、BEA GDP、BLS QCEW、EIA 与 MSHA 设施清单、USGS 土地覆盖、DoD 设施与开支文件、FHWA 货运流、USACE 与 FAA 交通、NPS 访问量、NSF 科研支出、美国宗教普查、CDC PLACES、FEMA 与 NOAA。每个仪表盘底部列出其来源与注意事项。",
    "Every number traces back to public data: open the": "所有数字都可追溯到公开数据：打开",
    "for sources. The link in the address bar always reopens this exact view. Based on":
      "查看来源。地址栏链接始终可重新打开当前视图。基于",
    "by Andrej Karpathy (MIT).": "作者 Andrej Karpathy（MIT）。",
    "Cities": "城市",
    "are the metropolitan and micropolitan areas published in the ACS 1-year estimates (the Census Bureau includes areas of roughly 65,000+ people, so a few now fall slightly below that), placed at their principal city. Their numbers cover the whole metro area, not just the city proper.":
      "指 ACS 单年估计中发布的大都市与微都市区（人口约 6.5 万以上，少数现在略低于此线），按其 principal city 落位；数字覆盖整个都市区，而不只是城市本身。",
    "These are residents' industries (ACS). The metro's specialised districts, from jobs counted at employers (BLS QCEW), are in the City View.":
      "这里是居民所属行业（ACS）。按雇主口径统计的专业化分区（BLS QCEW）在「城市视图」中。",
    "· ACS 2025 1-year": "· ACS 2025 单年",
    // Almanac and regional terminology (shared engine)
    "Search cities & regions":
      "搜索城市与地区",
    "Search cities and regions":
      "搜索城市与地区",
    "are the main population centres in the committed data, placed at their principal city. Their numbers follow the source's city or metro definition (see":
      "是已提交数据中的主要人口中心，按其主要城市落位。数字遵循来源的城市或都市区口径（见",
    "); metro figures cover the whole metro area, not just the city proper.":
      "）；都市区数字覆盖整个都市区，而不只是城市本身。",
    "Civilization's yields mapped onto real measures. Job-based yields count":
      "把《文明》的产出映射到真实指标。按就业计算的产出统计",
    "residents":
      "居民",
    "employed in an industry (where workers live, not where they work).":
      "在某一行业就业的居民（按居住地，不按工作地）。",
    "Gold is GDP":
      "金币即 GDP",
    ": output per year, counted where the work is done.":
      "：年产出，按工作地统计。",
    "Amenities & housing":
      "设施与住房",
    "Unemployment = unemployed ÷ the labour force. Rent ÷ income = median gross rent × 12 ÷ median household income: a rough affordability signal, not a household-level burden rate.":
      "失业率 = 失业人口 ÷ 劳动力。租金 ÷ 收入 = 租金中位数 × 12 ÷ 家庭收入中位数：这是粗略的可负担性信号，不是家庭层面的负担率。",
    "compare the mapped first-level regions; areas outside the map frame are not ranked.":
      "比较已映射的一级区域；地图范围外的区域不参与排名。",
    "Areas that cross first-level boundaries are listed under every region they touch, with their whole-area numbers.":
      "跨一级边界的区域会在其接触的每个区域下列出，数字按整个区域计算。",
    "This build has no first-level region table, so region panels show names and cities only.":
      "此版本没有一级区域数据，区域面板只显示名称和城市。",
    "Each hex averages the ETOPO1 elevation samples inside it. Relief comes from the mean elevation and roughness (standard deviation) of those samples; shading comes from elevation differences with neighbouring hexes, lit from the north-west.":
      "每个六边形对其内部的 ETOPO1 高程采样取平均。地形起伏来自这些采样的平均高程和粗糙度（标准差）；阴影来自与相邻六边形的高程差，光源在西北方向。",
    "Land cover":
      "土地覆盖",
    "The base colour of each hex is its dominant land-cover group: the largest group among the land samples inside it. Small symbols show the mix: trees scale with the forest share, and fields, reeds, shrubs and grass tufts mark farmland, wetland, scrub and grassland.":
      "每个六边形的底色是其占主导的土地覆盖组：六边形内部陆地采样中面积最大的组。小图标表示组成：树木随森林占比缩放，田块、芦苇、灌丛和草丛分别表示农田、湿地、灌丛和草原。",
    "This data build has no land-cover layer yet; land is coloured by elevation.":
      "此数据版本尚无土地覆盖层，陆地按高程着色。",
    "Relief":
      "地形起伏",
    "Water":
      "水域",
    "Beyond the borders":
      "边界之外",
    "Neighbouring land outside the mapped regions is drawn under a light fog: it is shown for context and not mapped in detail.":
      "已映射区域之外的邻国陆地以浅雾绘制：仅用于提供背景，不做详细映射。",
    "The legend shows how many hexes fall at each value. Hover or drag on it to show only that range on the map.":
      "图例显示每个数值区间有多少个六边形。将鼠标悬停或拖动到图例上，可只在地图上显示该范围。",
    "Scale:":
      "刻度：",
    "higher is better":
      "越高越好",
    "higher is worse":
      "越低越好",
    "linear":
      "线性",
    "log":
      "对数",
    "Resources mark the mapped area's biggest power plants, mines and oil & gas fields on the tiles where they are. Only meaningful sites are shown: each type's threshold is in its description. When zoomed out, a hex shows its highest-ranked resource; zoom in to see more. Press":
      "资源在地图上标出已映射区域内最大的电厂、矿场和油气田。只显示有意义的站点：每类的门槛见其说明。缩小时每个六边形显示排名最高的资源；放大可看到更多。按",
    "to show or hide them.":
      "显示或隐藏。",
    "This data build has no resources layer.":
      "此数据版本没有资源层。",
    "Type":
      "类型",
    "What counts":
      "统计内容",
    "Source:":
      "来源：",
    "value in":
      "单位：",
    "homepage":
      "主页",
    "Ocean":
      "海洋",
    "Coast":
      "海岸",
    "Lake":
      "湖泊",
    "Flat":
      "平原",
    "Hills":
      "丘陵",
    "Mountains":
      "山地",
    "Peaks":
      "山峰",
    "Deciduous forest":
      "落叶林",
    "Conifer forest":
      "针叶林",
    "Mixed forest":
      "混交林",
    "Scrub & desert":
      "灌丛与荒漠",
    "Grassland":
      "草原",
    "Pasture":
      "牧场",
    "Cropland":
      "农田",
    "Wetland":
      "湿地",
    "Urban":
      "城市",
    "Barren":
      "裸地",
    "Ice & snow":
      "冰雪",
    "Biomass plant":
      "生物质电厂",
    "Biomass plants ≥ 200 MW (WRI GPPD).":
      "生物质电厂，≥ 200 MW（WRI GPPD）。",
    "Coal plant":
      "燃煤电厂",
    "Coal-fired plants ≥ 1,000 MW (WRI GPPD).":
      "燃煤电厂，≥ 1,000 MW（WRI GPPD）。",
    "Gas plant":
      "燃气电厂",
    "Gas plants ≥ 1,000 MW (WRI GPPD).":
      "燃气电厂，≥ 1,000 MW（WRI GPPD）。",
    "Hydropower":
      "水电站",
    "Hydropower ≥ 1,000 MW (WRI GPPD).":
      "水电站，≥ 1,000 MW（WRI GPPD）。",
    "Nuclear plant":
      "核电站",
    "All nuclear plants in WRI GPPD.":
      "WRI GPPD 中的全部核电站。",
    "Oil plant":
      "燃油电厂",
    "Oil-fired plants ≥ 500 MW (WRI GPPD).":
      "燃油电厂，≥ 500 MW（WRI GPPD）。",
    "Solar farm":
      "太阳能电站",
    "Solar farms ≥ 500 MW (WRI GPPD).":
      "太阳能电站，≥ 500 MW（WRI GPPD）。",
    "Wind farm":
      "风电场",
    "Wind farms ≥ 500 MW (WRI GPPD).":
      "风电场，≥ 500 MW（WRI GPPD）。",
    "Ranks": "排名",
    "Energy": "能源",
    "Minerals": "矿产",
    "Agriculture": "农业",
    "residents employed in an industry": "在某一行业就业的居民",
    "(where workers live, not where they work).": "（按居住地，不按工作地）。",
    "Visa guide": "签证指南",
    "Visa application guides": "签证申请指南",
    "Universities": "大学",
    "QS top-100 universities in this region": "本地区 QS 世界前 100 大学",
  };

  // Dynamic phrases that exact matching cannot cover.
  const RULES = [
    [/^Rank among the ([\d,]+) mapped states \(1 = largest\)$/, "在 $1 个已映射地区中排名（1 = 最大）"],
    [/^#([\d,]+) of ([\d,]+)$/, "第 $1 / 共 $2"],
    [/^([\d,]+) of ([\d,]+)$/, "$1 / $2"],
    [/^([\d,]+) points · drag to select$/, "$1 个点 · 拖动框选"],
    [/^\(([\d,]+) hexes\)$/, "（$1 个六边形）"],
    [/^([\d,]+) yrs$/, "$1 年"],
    [/^No city or state matches “(.+)”$/, "没有匹配“$1”的城市或地区"],
    [/^Open (.+)$/, "打开 $1"],
    [/^Saved (.+)$/, "已保存 $1"],
    [/^(≈|▲) US (.+)$/, "$1 美国 $2"],
    [/^since (\d{4})$/, "较 $1 年"],
    [/^(.+) selected\.$/, "已选择 $1。"],
    [/^(.+) selected\. (.+)$/, "已选择 $1。$2"],
    [/^people · (.+) employed ·$/, "人口 · 就业 $1 ·"],
    [/^(\$[\d.]+[KM]?) per person$/, "$1 人均"],
    [/^GDP \((\d{4})\)$/, "GDP（$1）"],
    // Almanac paragraphs whose numbers come from each region's data.
    [/^The map is projected with an equal-area projection and cut into ([\d.]+)×([\d.]+) hexes, each ([\d.]+) km corner to corner\. Each hex belongs to the first-level region under its centre\. Terrain comes from elevation samples inside each hex\.$/, "地图采用等面积投影，切成 $1×$2 个六边形，每个六边形对角线约 $3 公里。每个六边形归属其中心所在的一级区域。地形来自六边形内部的高程采样。"],
    [/^Click any land hex without a city to open its first-level region\. A region's numbers are its own totals and medians from the same tables as the cities \((.+)\), not the sum of its cities, so rural areas count too\.$/, "点击任意没有城市的陆地六边形可打开其一级区域。区域数字来自与城市相同的表，是该区域自身的总量和中位数（$1），不是各城市之和，因此乡村地区也计入。"],
    [/^Lenses recolour the map by one measure, built from first-level-region data \((.+)\)\. Each hex is sampled at 7 points\. A region covering some of them is assumed to cover that share of the hex\. Small dense regions that no sample hits are added to the hex containing their centre\. Income and home value are averaged over the regions in a hex, weighted by population\.$/, "镜头用一个指标为地图重新着色，数据来自一级区域（$1）。每个六边形采样 7 个点；覆盖其中部分点的区域被视为覆盖六边形的相应比例；没有采样点命中的小而密集区域会加进其中心所在的六边形。收入和房屋价值在六边形内的区域间按人口加权平均。"],

  ];

  const ATTRS = ["title", "aria-label", "placeholder", "alt"];
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CANVAS", "TEXTAREA", "INPUT", "CODE", "PRE", "SVG"]);

  const norm = (s) => s.replace(/\s+/g, " ").trim();

  function lookup(value) {
    const key = norm(value);
    if (Object.prototype.hasOwnProperty.call(DICT, key)) return DICT[key];
    for (const [re, out] of RULES) {
      const m = key.match(re);
      if (m) return out.replace(/\$(\d)/g, (_, i) => m[+i] ?? "");
    }
    return null;
  }

  function translateText(node) {
    const value = node.nodeValue;
    if (!value) return;
    const core = norm(value);
    if (!core) return;
    let hit = lookup(core);
    if (hit == null) return;
    // "Share" is the top-bar button, but also a table column ("占比").
    if (core === "Share") hit = node.parentElement?.closest("#btn-share, #pedia") ? "分享" : "占比";
    const lead = value.match(/^\s*/)[0];
    const trail = value.match(/\s*$/)[0];
    const next = lead + hit + trail;
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  const skipTag = (el) => !!el && SKIP.has(String(el.tagName || "").toUpperCase());
  const SKIP_ATTR = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CANVAS", "SVG"]);
  const skipAttr = (el) => !!el && SKIP_ATTR.has(String(el.tagName || "").toUpperCase());

  function translateAttrs(el) {
    if (!el || skipAttr(el)) return;
    for (const name of ATTRS) {
      const value = el.getAttribute?.(name);
      if (!value) continue;
      const hit = lookup(value.trim());
      if (hit != null) el.setAttribute(name, hit);
    }
  }

  function translateElement(el) {
    if (!el) return;
    translateAttrs(el);
    if (skipTag(el)) return;
    for (const child of el.querySelectorAll("*")) translateAttrs(child);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (skipTag(node.parentElement)) continue;
      translateText(node);
    }
  }

  function translateAll() {
    if (lang !== "zh") return;
    if (document.body) translateElement(document.body);
    document.title = "中东·高加索战略地图 — 真实数据";
  }

  let queued = false;
  const pending = new Set();

  function schedule(node) {
    if (lang !== "zh") return;
    pending.add(node);
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      for (const n of pending) {
        if (!n.isConnected) continue;
        if (n.nodeType === Node.TEXT_NODE) translateText(n);
        else if (n.nodeType === Node.ELEMENT_NODE) translateElement(n);
      }
      pending.clear();
    });
  }

  function startObserver() {
    if (typeof MutationObserver !== "function" || !document.body) return;
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "characterData") schedule(m.target);
        else if (m.type === "childList") {
          for (const n of m.addedNodes) schedule(n);
        } else if (m.type === "attributes" && m.target.nodeType === 1) {
          schedule(m.target);
        }
      }
    }).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
  }

  function addToggle() {
    const bar = document.querySelector("#topbar .tb-buttons");
    if (!bar || document.querySelector(".btn-lang")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-lang";
    button.textContent = lang === "zh" ? "EN" : "中";
    const label = lang === "zh" ? "Switch to English" : "切换到中文";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", () => {
      const next = lang === "zh" ? "en" : "zh";
      localStorage.setItem(KEY, next);
      const url = new URL(location.href);
      url.searchParams.set("lang", next);
      location.replace(url.toString());
    });
    const search = document.querySelector("#topbar .search");
    if (matchMedia("(max-width: 700px)").matches && search) search.after(button);
    else bar.prepend(button);
  }

  // Diagnostics for the test harness: what English is still visible?
  window.__usacivI18n = {
    get lang() { return lang; },
    missing() {
      const out = new Map();
      if (!document.body) return [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || skipTag(parent)) continue;
        const core = norm(node.nodeValue || "");
        if (core.length < 2 || !/[A-Za-z]/.test(core) || lookup(core) != null) continue;
        out.set(core, (out.get(core) || 0) + 1);
      }
      return [...out.entries()].sort((a, b) => b[1] - a[1]);
    },
  };

  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  addToggle();
  if (lang === "zh") {
    translateAll();
    startObserver();
  }
})();

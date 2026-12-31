(() => {
  "use strict";

  const LANG_KEY = "usaciv.lang";
  const MY_KEY = "yqbao.my.v1";
  const CHECK_PREFIX = "twifa.checklist.v1.";
  const TIMELINE_PREFIX = "twifa.timeline.v1.";
  const REPO_URL = "https://github.com/X-Singularity/TheWorldIsFlatAgain";
  const LOCK_KEY = "yqbao.lock.v1";
  const UNLOCK_SESSION = "yqbao.unlocked";

  const TAGS = ["all", "visit", "study", "work", "family", "skilled", "documents"];
  const GUIDE_TAGS = {
    us: ["visit", "study", "work", "family"],
    ca: ["visit", "study", "work", "family", "skilled"],
    uk: ["visit", "study", "work", "family", "skilled"],
    eu: ["visit", "study", "work", "family"],
    au: ["visit", "study", "work", "family", "skilled"],
    nz: ["visit", "study", "work", "family", "skilled"],
    jp: ["visit", "study", "work"],
    kr: ["visit", "study", "work"],
    hk: ["study", "work", "skilled"],
    sg: ["study", "work", "skilled"],
    cn: ["documents"],
    my: ["visit", "study", "work"],
    th: ["visit", "study", "work"],
    ae: ["visit", "work"],
    id: ["visit", "study", "work", "family"],
    vn: ["visit", "study", "work", "family"],
    ph: ["visit", "study", "work", "family"],
    tr: ["visit", "study", "work", "family"],
    kh: ["visit", "study", "work", "family"],
    lk: ["visit", "study", "work", "family"],
    mv: ["visit", "study", "work", "family"],
    np: ["visit", "study", "work", "family"],
    la: ["visit", "study", "work", "family"],
  };
  const GUIDE_EMOJI = {
    us: "🇺🇸", ca: "🇨🇦", uk: "🇬🇧", eu: "🇪🇺", au: "🇦🇺", nz: "🇳🇿",
    jp: "🇯🇵", kr: "🇰🇷", hk: "🇭🇰", sg: "🇸🇬", cn: "🇨🇳", my: "🇲🇾",
    th: "🇹🇭", ae: "🇦🇪", id: "🇮🇩", vn: "🇻🇳", ph: "🇵🇭", tr: "🇹🇷", kh: "🇰🇭", lk: "🇱🇰",
    mv: "🇲🇻", np: "🇳🇵", la: "🇱🇦",
  };

  const T = (zh, en) => ({ zh, en });
  const TEXT = {
    loading: T("正在加载签证数据…", "Loading visa data…"),
    loadError: T("加载失败。请确认网络或刷新重试；也可以先返回主页。", "Could not load data. Check your connection or retry."),
    retry: T("重试", "Retry"),
    searchPlaceholder: T("搜索国家、签证类型或材料…", "Search countries, visa types or documents…"),
    all: T("全部", "All"),
    visit: T("旅游访问", "Visit"),
    study: T("留学", "Study"),
    work: T("工作", "Work"),
    family: T("家庭", "Family"),
    skilled: T("技术移民/优才", "Skilled / talent"),
    documents: T("出境证件", "Exit documents"),
    homeTitle: T("今天准备去哪里的签证？", "Where are you applying today?"),
    homeLead: T("{n} 个目的地的官方入口、材料清单、时间线与规划工具；所有申请记录只保存在本机。", "Official links, checklists, timelines and planning tools for {n} destinations; your records stay on this device."),
    startTitle: T("3 步开始", "Start in 3 steps"),
    startHint: T("选目的、选目的地、填目标日期；会自动加入“我的申请”并预填时间线。", "Pick a purpose, a destination and a target date; it will add the guide to My apps and prefill the timeline."),
    startPurpose: T("① 主要目的", "1. Purpose"),
    startDestination: T("② 目的地", "2. Destination"),
    startDate: T("③ 目标日期（可选）", "3. Target date (optional)"),
    startChoose: T("请选择", "Choose"),
    startButton: T("开始准备 →", "Start preparing →"),
    planQuick: T("规划自测", "Plan check"),
    guidesQuick: T("全部指南", "All guides"),
    compareTitle: T("签证指南对比", "Compare visa guides"),
    comparePick: T("对比", "Compare"),
    compareSelected: T("{n}/3 已选", "{n}/3 selected"),
    compareNeedMore: T("再选 1 个即可查看对比", "Select one more to compare"),
    compareMax: T("最多对比 3 个指南", "Compare up to 3 guides"),
    compareView: T("查看对比 →", "View comparison →"),
    compareClear: T("清空", "Clear"),
    compareRemove: T("移除", "Remove"),
    compareField: T("项目", "Field"),
    compareSummary: T("摘要", "Summary"),
    compareUpdated: T("更新时间", "Updated"),
    compareTags: T("适用场景", "Tags"),
    compareFees: T("费用说明", "Fees"),
    compareTiming: T("审理时间", "Processing time"),
    comparePlan: T("规划自测", "Planning check"),
    comparePlanOpen: T("打开规划自测 →", "Open planning check →"),
    compareUniversities: T("QS 大学参考", "QS universities"),
    compareOpenFull: T("在完整指南页对比 ↗", "Open in full guide page ↗"),
    compareCopy: T("复制摘要", "Copy summary"),
    compareCopied: T("已复制对比摘要。", "Comparison copied."),
    compareCopyFailed: T("复制失败，请手动选择文本。", "Copy failed; select the text manually."),
    compareNeedTwo: T("请至少选择 2 个指南进行对比。", "Select at least 2 guides to compare."),
    compareBack: T("返回指南", "Back to guides"),
    myQuick: T("我的申请", "My apps"),
    explore: T("探索目的地", "Explore destinations"),
    guideUpdated: T("指南更新 {date}", "Guide updated {date}"),
    guideToc: T("本页目录", "On this page"),
    showAll: T("查看全部 {n} 个指南 →", "Show all {n} guides →"),
    noResults: T("没有匹配的指南，换个关键词或筛选试试。", "No matching guides. Try another keyword or filter."),
    resetFilters: T("重置筛选", "Reset filters"),
    resultsCount: T("显示 {shown} / {total} 个", "Showing {shown} of {total}"),
    resultsTotal: T("共 {n} 个指南", "{n} guides"),
    back: T("返回", "Back"),
    openFullGuide: T("打开完整指南 ↗", "Open full guide ↗"),
    openPlan: T("规划工具", "Plan tool"),
    addMy: T("＋ 加入我的申请", "＋ Add to my apps"),
    inMy: T("✓ 已在我的申请", "✓ In my apps"),
    saved: T("已收藏", "Saved"),
    planned: T("计划日期", "Target date"),
    docs: T("材料", "Documents"),
    official: T("官方入口", "Official links"),
    chinaOffices: T("中国大陆使领馆/签证申请中心", "Embassies, consulates & visa centres in mainland China"),
    chinaOfficesVerified: T("核验日期", "Addresses checked"),
    chinaOfficesReport: T("地址有误？提交反馈", "Report an address issue"),
    types: T("常见签证类型", "Visa types"),
    documents: T("材料清单", "Document checklist"),
    timeline: T("办理时间线", "Timeline planner"),
    steps: T("办理步骤", "Application steps"),
    faq: T("常见问题", "FAQ"),
    universities: T("大学参考（QS）", "University reference (QS)"),
    deepService: T("深度服务：申请策略与材料主线", "Deep service: application strategy and evidence"),
    invitationLetters: T("展会/会议签证支持信（邀请函）", "Trade show / conference visa support letters"),
    invitationApply: T("申请方式", "How to apply"),
    invitationSite: T("官网", "Website"),
    adminProcessing: T("行政审核（Administrative Processing / 221(g)）", "Administrative Processing (221(g))"),
    b1b2Purposes: T("B1/B2 常见合法目的", "Common legitimate B1/B2 purposes"),
    studentLeaveLetter: T("在读学生准假证明（英文模板）", "Student leave approval letter (English template)"),
    studentTemplateEn: T("英文模板（打印给学校盖章）", "English template (print and have the school seal it)"),
    studentTemplateZh: T("中文对照（给学校老师看）", "Chinese reference (for school staff)"),
    timelineHint: T("输入目标递交/出发日期和提前周数，倒推材料准备节点；日期只保存在本机。", "Enter a target date and lead weeks to work backward through preparation; dates stay on this device."),
    startDate: T("目标日期", "Target date"),
    leadWeeks: T("提前周数", "Weeks ahead"),
    timelineEmpty: T("先选择目标日期，即可生成倒推时间线。", "Pick a target date to generate a backward timeline."),
    timelineIcs: T("导出日历 (.ics)", "Export calendar (.ics)"),
    clearChecked: T("清除勾选", "Clear checks"),
    myTitle: T("我的申请", "My applications"),
    myLead: T("这里是你收藏的指南和本机上的准备进度；不会上传到任何服务器。", "Saved guides and local preparation progress; nothing is uploaded."),
    myEmpty: T("还没有申请记录。打开任意指南，加入“我的申请”或勾选材料清单。", "No applications yet. Open a guide and add it to My apps or start checking documents."),
    goGuides: T("浏览指南", "Browse guides"),
    progressOverviewTitle: T("准备总览", "Preparation overview"),
    progressSummary: T("{apps} 个进行中申请 · 平均材料完成 {pct}%", "{apps} active application(s) · {pct}% average checklist progress"),
    progressNearest: T("最近目标日期：{date}（还有 {days} 天）", "Nearest target date: {date} ({days} days left)"),
    progressNearestToday: T("最近目标日期：{date}（就是今天）", "Nearest target date: {date} (today)"),
    progressNearestPast: T("最近目标日期：{date}（已过 {days} 天）", "Nearest target date: {date} ({days} days ago)"),
    progressNoDates: T("尚未设置目标日期，可先在指南时间线里填写。", "No target dates set yet; add one in a guide timeline."),
    progressViewMy: T("查看我的申请 →", "View my applications →"),
    progressDocs: T("材料 {done}/{total}", "Documents {done}/{total}"),
    progressNextDoc: T("下一项：{name}", "Next: {name}"),
    progressAllDocs: T("材料已全部勾选", "All documents checked"),
    progressTarget: T("目标日期：{date} · 还有 {days} 天", "Target date: {date} · {days} days left"),
    progressTargetToday: T("目标日期：{date} · 就是今天", "Target date: {date} · today"),
    progressTargetPast: T("目标日期：{date} · 已过 {days} 天", "Target date: {date} · {days} days ago"),
    progressNextMilestone: T("下一节点：{date} · {title}（还有 {days} 天）", "Next milestone: {date} · {title} ({days} days left)"),
    progressNextMilestoneToday: T("下一节点：{date} · {title}（就是今天）", "Next milestone: {date} · {title} (today)"),
    progressNextMilestonePast: T("下一节点：{date} · {title}（已过 {days} 天）", "Next milestone: {date} · {title} ({days} days ago)"),
    progressNoTimeline: T("尚未设置目标日期", "No target date set"),
    planEyebrow: T("本地规划", "Local planner"),
    planTitle: T("先看路径，再准备材料", "See the route, then prepare"),
    planLead: T("选择目的地和主要目标，查看常见路径、需要核对的条件与官方入口。", "Choose a destination and goal to see common pathways, things to verify and official links."),
    openFullPlan: T("打开完整规划自测 ↗", "Open full planning check ↗"),
    destination: T("目的地", "Destination"),
    goal: T("主要目标", "Main goal"),
    pathway: T("常见路径", "Common pathway"),
    verify: T("需要重点核对", "Key things to verify"),
    graduate: T("毕业后衔接参考", "Post-study transition reference"),
    noPathway: T("这个目的地暂无该目标的路径条目，可换一个目标或打开完整规划工具查看。", "No pathway for this destination and goal yet. Try another goal or open the full planner."),
    planDisclaimer: T("仅作信息整理与自我核对，不构成法律建议，也不保证签证结果；请以官方最新说明为准。", "Organized information for self-checking only; not legal advice and no outcome is guaranteed. Follow the latest official guidance."),
    moreTitle: T("更多", "More"),
    moreLead: T("完整站点入口、数据说明与本机记录管理。", "Full site shortcuts, data notes and local record controls."),
    installTitle: T("安装到主屏幕", "Install to home screen"),
    installText: T("可安装为独立应用，离线也能查看已缓存的指南与本地记录。", "Install as a standalone app to open cached guides and local records offline."),
    installBtn: T("安装易签宝", "Install Yiqianbao"),
    installIos: T("在 iPhone/iPad 的 Safari 中点击“分享”按钮，然后选择“添加到主屏幕”。", "On iPhone/iPad Safari, tap Share and choose “Add to Home Screen”."),
    installStandalone: T("易签宝已作为独立应用运行。", "Yiqianbao is already running as a standalone app."),
    installUnavailable: T("当前浏览器未提供自动安装入口，可使用浏览器菜单中的“安装应用”或“添加到主屏幕”。", "This browser did not expose an automatic install prompt; use the browser menu’s “Install app” or “Add to Home Screen”."),
    installAccepted: T("已接受安装提示。", "Install prompt accepted."),
    installDismissed: T("已取消安装提示。", "Install prompt dismissed."),
    updateAvailable: T("新版本已准备好，刷新后使用最新内容。", "A new version is ready; refresh to use the latest content."),
    refreshNow: T("刷新现在", "Refresh now"),
    offlineNotice: T("当前处于离线状态，可继续查看已缓存的指南和本地记录。", "You are offline; cached guides and local records remain available."),
    fullVisa: T("完整签证模块", "Full visa module"),
    fullPlan: T("完整规划自测", "Full planning check"),
    formReference: T("本地资料卡与填表参考", "Local profile & form reference"),
    scanTool: T("本地证件扫描与 PDF 整理", "Local document scanner & PDF merge"),
    interviewPrep: T("面谈与递签问答准备", "Interview & submission Q&A prep"),
    letterTemplates: T("行程单/说明信/在职准假模板", "Itinerary, cover & employment letter templates"),
    prepareCenter: T("签证准备中心", "Visa preparation center"),
    statusTracker: T("申请状态与预约追踪", "Application status & appointment tracker"),
    worldMap: T("世界地图", "World map"),
    homePage: T("站点首页", "Site home"),
    repo: T("GitHub 仓库", "GitHub repository"),
    privacyTitle: T("隐私与本地优先", "Privacy and local-first"),
    privacyText: T("易签宝不要求注册，不上传个人材料。收藏、勾选、时间线日期与规划结果仅保存在当前浏览器；清除记录后无法恢复。", "Yiqianbao has no account and uploads no documents. Saved items, checks, target dates and planning results stay in this browser; cleared records cannot be restored."),
    disclaimerTitle: T("免责声明", "Disclaimer"),
    disclaimerText: T("本工具只整理通用规则与官方链接，不替代官方要求或持牌移民/法律意见；费用、审理时间和政策可能变化，请始终以官方最新说明为准。", "This tool organizes general rules and official links only. It does not replace official requirements or licensed immigration/legal advice; fees, processing times and policies change."),
    dataTitle: T("本机记录", "On-device records"),
    dataText: T("当前保存了 {my} 个申请收藏、{checks} 条已勾选材料、{timelines} 个时间线日期。", "Currently saved: {my} pinned applications, {checks} checked documents, {timelines} timeline dates."),
    backupNote: T("清单、时间线、收藏、资料卡、面谈、文书与申请状态仅保存在本浏览器；可导出 JSON 备份或从备份导入（不会上传）。", "Checklists, timelines, saved apps, profile, interview notes, letters and application status stay in this browser; export a JSON backup or import one (nothing is uploaded)."),
    exportLocal: T("导出备份", "Export backup"),
    importLocal: T("导入备份", "Import backup"),
    backupExported: T("已导出本地备份。", "Local backup exported."),
    backupReady: T("已读取备份。请选择合并或覆盖导入。", "Backup loaded. Choose merge or replace."),
    backupInvalid: T("备份文件无效或版本不受支持。", "Backup file is invalid or its version is unsupported."),
    backupPreview: T(
      "备份包含 {lists} 组材料清单（{items} 项）、{timelines} 个时间线、{my} 个收藏、{profile} 项资料卡、{interview} 条面谈回答（{checked} 项已准备）、{letters} 项文书草稿、{status} 个申请状态。合并会保留现有内容并补充缺失项；覆盖会清除现有清单、时间线、收藏和本地工具资料。",
      "Backup contains {lists} checklist group(s) ({items} items), {timelines} timeline(s), {my} saved item(s), {profile} profile field(s), {interview} interview answer(s) ({checked} marked ready), {letters} letter field(s) and {status} application status record(s). Merge keeps existing records and fills missing fields; replace clears existing checklists, timelines, saved items and local tool data.",
    ),
    backupMerge: T("合并导入", "Merge import"),
    backupReplace: T("覆盖导入", "Replace import"),
    backupCancel: T("取消", "Cancel"),
    backupMerged: T("已合并导入本地记录。", "Local records merged."),
    backupReplaced: T("已覆盖导入本地记录。", "Local records replaced."),
    clearLocal: T("清除本地申请数据", "Clear local application data"),
    lockTitle: T("本机 PIN 锁", "Local PIN lock"),
    lockLead: T("可选：每次重新打开 App 时输入 4–6 位数字 PIN；只在本机校验，不上传，也不加密本地数据。", "Optional: require a 4–6 digit PIN when reopening the app; checked on this device only, not uploaded, and does not encrypt local data."),
    lockSet: T("开启 / 更新 PIN", "Enable / update PIN"),
    lockDisable: T("关闭 PIN 锁", "Disable PIN lock"),
    lockNow: T("立即锁定", "Lock now"),
    lockPlaceholder: T("4–6 位数字 PIN", "4–6 digit PIN"),
    lockInvalid: T("请输入 4–6 位数字 PIN。", "Enter a 4–6 digit PIN."),
    lockEnabled: T("本机 PIN 锁已开启。", "Local PIN lock is enabled."),
    lockDisabled: T("本机 PIN 锁未开启。", "Local PIN lock is disabled."),
    lockDisableConfirm: T("确定关闭本机 PIN 锁吗？", "Disable the local PIN lock?"),
    lockUnlockTitle: T("易签宝已锁定", "Yiqianbao is locked"),
    lockUnlockLead: T("输入本机 PIN 解锁；数据仍只保存在本机。", "Enter your local PIN to unlock; data stays on this device."),
    lockUnlock: T("解锁", "Unlock"),
    lockWrong: T("PIN 不正确，请重试。", "Incorrect PIN, try again."),
    lockForgot: T("忘记 PIN？重置会清除本机所有记录和 PIN 锁。", "Forgot PIN? Resetting clears all local records and the PIN lock."),
    lockResetConfirm: T("确定清除本机所有记录并重置 PIN 锁吗？此操作不可恢复。", "Clear all local records and reset the PIN lock? This cannot be undone."),
    clearConfirm: T("确定清除所有本机收藏、清单勾选和时间线日期吗？此操作不可恢复。", "Clear all saved applications, checklist ticks and timeline dates? This cannot be undone."),
    cleared: T("已清除本机申请数据。", "Local application data cleared."),
    guideNotFound: T("没有找到这个指南。", "Guide not found."),
    docsProgress: T("材料 {done}/{total}", "Docs {done}/{total}"),
    checkAll: T("全部勾选", "Check all"),
    timelineDate: T("目标日期", "Target date"),
  };

  const view = document.getElementById("view");
  const langBtn = document.getElementById("lang");
  const state = {
    lang: "zh",
    guides: [],
    plan: null,
    unis: null,
    tab: "home",
    query: "",
    tag: "all",
    planRegion: "",
    planGoal: "study",
    moreStatus: "",
    pendingImport: null,
    compareIds: [],
    installPrompt: null,
    installed: false,
    pwaStatus: "",
    updateAvailable: false,
    offline: typeof navigator !== "undefined" && navigator.onLine === false,
    loaded: false,
  };

  function t(key) {
    return (TEXT[key] && TEXT[key][state.lang]) || "";
  }

  function pick(obj, base) {
    if (!obj) return "";
    return obj[`${base}_${state.lang}`] || obj[`${base}_zh`] || "";
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function button(label, cls, onClick) {
    const node = el("button", cls, label);
    node.type = "button";
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage can be unavailable in private mode */
    }
  }

  function readChecks(guideId) {
    const val = readJSON(CHECK_PREFIX + guideId, []);
    return Array.isArray(val) ? val.filter((n) => Number.isInteger(n)) : [];
  }

  function writeChecks(guideId, indices) {
    writeJSON(CHECK_PREFIX + guideId, indices);
  }

  function readTimeline(guideId) {
    const val = readJSON(TIMELINE_PREFIX + guideId, null);
    return val && typeof val === "object" ? val : { date: "", lead: 8 };
  }

  function writeTimeline(guideId, value) {
    writeJSON(TIMELINE_PREFIX + guideId, value);
  }

  function readMy() {
    const val = readJSON(MY_KEY, []);
    return Array.isArray(val) ? val.filter((id) => typeof id === "string") : [];
  }

  function writeMy(ids) {
    writeJSON(MY_KEY, ids);
  }

  function ensureMy(guideId) {
    const ids = readMy();
    if (!ids.includes(guideId)) {
      ids.push(guideId);
      writeMy(ids);
    }
  }

  function toggleMy(guideId) {
    const ids = readMy();
    const next = ids.includes(guideId) ? ids.filter((id) => id !== guideId) : ids.concat(guideId);
    writeMy(next);
  }

  function guideById(id) {
    return state.guides.find((g) => g.id === id);
  }

  function guideTitle(guide) {
    return pick(guide, "title");
  }

  function guideTags(guide) {
    if (Array.isArray(guide.tags) && guide.tags.length) return guide.tags;
    return GUIDE_TAGS[guide.id] || [];
  }

  function guideUpdatedDate(guide) {
    const raw = `${guide[`updated_${state.lang}`] || ""} ${guide.updated_zh || ""} ${guide.updated_en || ""}`;
    const match = raw.match(/\d{4}-\d{2}-\d{2}/);
    return match ? match[0] : "";
  }

  function guideSub(guide) {
    return pick(guide, "subtitle");
  }

  function guideSummary(guide) {
    return pick(guide, "summary");
  }

  function tagLabel(tag) {
    return t(tag);
  }

  function myStatusText(guide) {
    const parts = [];
    const checks = readChecks(guide.id);
    if (checks.length) parts.push(t("docsProgress").replace("{done}", checks.length).replace("{total}", (guide.documents || []).length));
    const tl = readTimeline(guide.id);
    if (tl.date) parts.push(`${t("planned")} ${tl.date}`);
    if (!parts.length && readMy().includes(guide.id)) parts.push(t("saved"));
    return parts.join(" · ");
  }

  function localProgressIds() {
    const ids = new Set(readMy());
    for (const g of state.guides) {
      if (readChecks(g.id).length || readTimeline(g.id).date) ids.add(g.id);
    }
    return ids;
  }

  function todayIsoDate() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  function daysFromToday(dateValue) {
    const target = parseDate(dateValue);
    const today = parseDate(todayIsoDate());
    if (!target || !today) return null;
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function countdownLabel(dateValue, keyFuture, keyToday, keyPast, extra) {
    const days = daysFromToday(dateValue);
    if (days === null) return "";
    const key = days > 0 ? keyFuture : days === 0 ? keyToday : keyPast;
    const vars = { date: dateValue, days: Math.abs(days), ...(extra || {}) };
    return t(key).replace(/\{(\w+)\}/g, (match, name) => (
      vars[name] !== undefined ? String(vars[name]) : match
    ));
  }

  function guideProgress(guide) {
    const docs = guide.documents || [];
    const checkedSet = new Set(readChecks(guide.id).filter((i) => Number.isInteger(i) && i >= 0 && i < docs.length));
    const checked = [...checkedSet].sort((a, b) => a - b);
    const nextIndex = docs.findIndex((_, index) => !checkedSet.has(index));
    const total = docs.length;
    const pct = total ? Math.round((checked.length / total) * 100) : 0;
    const tl = readTimeline(guide.id);
    const date = tl.date && parseDate(tl.date) ? tl.date : "";
    const lead = Math.min(52, Math.max(1, Math.round(Number(tl.lead) || 8)));
    const rows = date ? computeTimeline(guide, date, lead) : [];
    const today = todayIsoDate();
    const nextRow = rows.find((row) => row.date >= today) || null;
    return {
      checked: checked.length,
      total,
      pct,
      nextDocName: nextIndex >= 0 ? pick(docs[nextIndex], "name") : "",
      date,
      lead,
      rows,
      nextRow,
    };
  }

  function progressBar(pct) {
    const bar = el("span", "progress-bar");
    const fill = el("i");
    fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    bar.append(fill);
    return bar;
  }

  function activeProgressItems() {
    const ids = localProgressIds();
    return state.guides
      .filter((guide) => ids.has(guide.id))
      .map((guide) => ({ guide, info: guideProgress(guide) }));
  }

  function progressOverviewSection() {
    const items = activeProgressItems();
    if (!items.length) return null;
    const avgPct = Math.round(items.reduce((sum, item) => sum + item.info.pct, 0) / items.length);
    const dates = items.map((item) => item.info.date).filter(Boolean).sort();
    const today = todayIsoDate();
    const future = dates.filter((date) => date >= today);
    const nearest = future.length ? future[0] : dates[dates.length - 1];
    const sec = el("section", "card-section progress-overview");
    sec.append(el("h3", "", t("progressOverviewTitle")));
    sec.append(el("p", "progress-summary", t("progressSummary")
      .replace("{apps}", items.length)
      .replace("{pct}", avgPct)));
    sec.append(progressBar(avgPct));
    sec.append(el(
      "p",
      "progress-line",
      nearest
        ? countdownLabel(nearest, "progressNearest", "progressNearestToday", "progressNearestPast")
        : t("progressNoDates"),
    ));
    const actions = el("div", "progress-actions");
    actions.append(button(t("progressViewMy"), "pill-btn", () => setTab("my")));
    sec.append(actions);
    return sec;
  }

  function sortProgressGuides(guides) {
    const today = todayIsoDate();
    const key = (guide) => {
      const date = guideProgress(guide).date;
      if (!date) return `2:${guideTitle(guide)}`;
      return date >= today ? `0:${date}:${guideTitle(guide)}` : `1:${date}:${guideTitle(guide)}`;
    };
    return [...guides].sort((a, b) => key(a).localeCompare(key(b)));
  }

  function progressCard(guide) {
    const info = guideProgress(guide);
    const card = el("a", "dest-card progress-card");
    card.href = `#guide/${encodeURIComponent(guide.id)}`;
    card.append(el("span", "dest-emoji", GUIDE_EMOJI[guide.id] || "🌐"));
    const body = el("span", "dest-body");
    body.append(el("span", "dest-title", guideTitle(guide)));
    body.append(el("span", "dest-sub", guideSub(guide)));
    const meta = el("span", "progress-meta");
    meta.append(el("span", "progress-docs", t("progressDocs").replace("{done}", info.checked).replace("{total}", info.total)));
    meta.append(el("span", "progress-pct", `${info.pct}%`));
    body.append(meta, progressBar(info.pct));
    if (info.total) {
      body.append(el(
        "span",
        "progress-line",
        info.nextDocName ? t("progressNextDoc").replace("{name}", info.nextDocName) : t("progressAllDocs"),
      ));
    }
    if (info.date) {
      body.append(el("span", "progress-line", countdownLabel(info.date, "progressTarget", "progressTargetToday", "progressTargetPast")));
      if (info.nextRow) {
        body.append(el(
          "span",
          "progress-line progress-milestone",
          countdownLabel(
            info.nextRow.date,
            "progressNextMilestone",
            "progressNextMilestoneToday",
            "progressNextMilestonePast",
            { title: info.nextRow.title },
          ),
        ));
      }
    } else {
      body.append(el("span", "progress-line progress-muted", t("progressNoTimeline")));
    }
    const updated = guideUpdatedDate(guide);
    if (updated) body.append(el("span", "dest-updated", t("guideUpdated").replace("{date}", updated)));
    card.append(body);
    return card;
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
    const [y, m, d] = value.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  function formatDate(dt) {
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function addDays(dt, days) {
    return new Date(dt.getTime() + days * 86400000);
  }

  function computeTimeline(guide, dateValue, leadWeeks) {
    const target = parseDate(dateValue);
    if (!target) return [];
    const weeks = Math.min(52, Math.max(1, Math.round(Number(leadWeeks) || 8)));
    const steps = guide.steps || [];
    if (!steps.length) return [];
    const start = addDays(target, -weeks * 7);
    const last = Math.max(steps.length - 1, 1);
    return steps.map((step, i) => {
      const offset = addDays(start, Math.round(((weeks * 7) / last) * i));
      return {
        date: i === steps.length - 1 ? formatDate(target) : formatDate(offset),
        title: pick(step, "title"),
        isTarget: i === steps.length - 1,
      };
    });
  }

  function applyStatic() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = state.lang === "zh"
      ? "易签宝 · 签证辅助工具 — TheWorldIsFlatAgain"
      : "Yiqianbao · Visa Assistant — TheWorldIsFlatAgain";
    for (const node of document.querySelectorAll("[data-zh][data-en]")) {
      node.textContent = state.lang === "zh" ? node.dataset.zh : node.dataset.en;
    }
    if (langBtn) {
      langBtn.textContent = state.lang === "zh" ? "EN" : "中文";
      langBtn.setAttribute("aria-label", state.lang === "zh" ? "Switch to English" : "切换到中文");
    }
  }

  function setLang(next) {
    state.lang = next === "en" ? "en" : "zh";
    try {
      localStorage.setItem(LANG_KEY, state.lang);
    } catch {
      /* ignore */
    }
    applyStatic();
    renderPwaNotices();
    if (state.loaded) renderRoute();
  }

  function parseRoute() {
    const raw = location.hash.replace(/^#/, "");
    const parts = raw.split("/");
    if (parts[0] === "guide" && parts[1]) {
      return { tab: "guides", guideId: decodeURIComponent(parts.slice(1).join("/")), compareIds: null };
    }
    if (parts[0] === "compare") {
      const ids = decodeURIComponent(parts.slice(1).join("/"))
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      return { tab: "guides", guideId: null, compareIds: ids };
    }
    const tab = ["home", "guides", "my", "plan", "more"].includes(parts[0]) ? parts[0] : "home";
    return { tab, guideId: null, compareIds: null };
  }

  function setTab(tab) {
    if (location.hash === `#${tab}`) {
      renderRoute();
    } else {
      location.hash = tab;
    }
  }

  function goGuide(id) {
    location.hash = `guide/${encodeURIComponent(id)}`;
  }

  function updateNav(active) {
    for (const node of document.querySelectorAll(".tab")) {
      const on = node.dataset.tab === active;
      node.classList.toggle("active", on);
      if (on) node.setAttribute("aria-current", "page");
      else node.removeAttribute("aria-current");
    }
  }

  function renderRoute() {
    const { tab, guideId, compareIds } = parseRoute();
    if (guideId) {
      state.tab = "guides";
      updateNav("guides");
      renderGuide(guideId);
    } else if (compareIds) {
      state.tab = "guides";
      updateNav("guides");
      renderCompareView(compareIds);
    } else {
      state.tab = tab;
      updateNav(tab);
      renderView();
    }
    window.scrollTo(0, 0);
  }

  function renderView() {
    view.textContent = "";
    if (!state.loaded) {
      view.append(el("p", "state-msg", t("loading")));
      return;
    }
    if (state.tab === "guides") renderGuides();
    else if (state.tab === "my") renderMy();
    else if (state.tab === "plan") renderPlan();
    else if (state.tab === "more") renderMore();
    else renderHome();
  }

  function section(title) {
    const sec = el("section", "card-section");
    sec.append(el("h3", "", title));
    return sec;
  }

  function comparePickNode(guide) {
    const label = el("label", "dest-compare");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.dataset.compareId = guide.id;
    cb.checked = state.compareIds.includes(guide.id);
    cb.disabled = state.compareIds.length >= 3 && !cb.checked;
    cb.setAttribute("aria-label", `${t("comparePick")} ${guideTitle(guide)}`);
    cb.addEventListener("change", () => toggleCompareSelection(guide.id, cb.checked));
    label.append(cb, el("span", "cp-text", t("comparePick")));
    return label;
  }

  function toggleCompareSelection(guideId, checked) {
    if (checked) {
      if (!state.compareIds.includes(guideId) && state.compareIds.length < 3) {
        state.compareIds = state.compareIds.concat(guideId);
      }
    } else {
      state.compareIds = state.compareIds.filter((id) => id !== guideId);
    }
    refreshCompareControls();
    renderCompareBar();
  }

  function refreshCompareControls() {
    for (const cb of document.querySelectorAll(".dest-compare input[data-compare-id]")) {
      cb.checked = state.compareIds.includes(cb.dataset.compareId);
      cb.disabled = state.compareIds.length >= 3 && !cb.checked;
    }
  }

  function renderCompareBar() {
    const bar = document.getElementById("compare-bar");
    if (!bar) return;
    bar.textContent = "";
    const selected = state.compareIds.map((id) => guideById(id)).filter(Boolean);
    if (!selected.length) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const sep = state.lang === "zh" ? "、" : ", ";
    bar.append(el(
      "p",
      "compare-bar-text",
      `${t("compareSelected").replace("{n}", selected.length)} · ${selected.map(guideTitle).join(sep)}`,
    ));
    if (selected.length >= 3) bar.append(el("p", "muted", t("compareMax")));
    else if (selected.length === 1) bar.append(el("p", "muted", t("compareNeedMore")));
    const actions = el("div", "compare-bar-actions");
    const view = button(t("compareView"), "pill-btn primary", () => {
      if (state.compareIds.length >= 2) {
        location.hash = `compare/${state.compareIds.map(encodeURIComponent).join(",")}`;
      }
    });
    view.disabled = selected.length < 2;
    const clear = button(t("compareClear"), "pill-btn", () => {
      state.compareIds = [];
      refreshCompareControls();
      renderCompareBar();
    });
    actions.append(view, clear);
    bar.append(actions);
  }

  function guideCard(guide, withCompare) {
    const card = el("a", "dest-card");
    card.href = `#guide/${encodeURIComponent(guide.id)}`;
    card.append(el("span", "dest-emoji", GUIDE_EMOJI[guide.id] || "🌐"));
    const body = el("span", "dest-body");
    body.append(el("span", "dest-title", guideTitle(guide)));
    body.append(el("span", "dest-sub", guideSub(guide)));
    const tags = el("span", "dest-tags");
    for (const tag of guideTags(guide).slice(0, 4)) {
      tags.append(el("span", "tag-pill", tagLabel(tag)));
    }
    if (tags.childNodes.length) body.append(tags);
    const updated = guideUpdatedDate(guide);
    if (updated) body.append(el("span", "dest-updated", t("guideUpdated").replace("{date}", updated)));
    const status = myStatusText(guide);
    if (status) body.append(el("span", "dest-status", status));
    card.append(body);
    if (!withCompare) return card;
    const wrap = el("div", "dest-wrap");
    wrap.append(card, comparePickNode(guide));
    return wrap;
  }

  function comparePlanRegion(guide) {
    return guide.plan_region === null ? null : (guide.plan_region || guide.id);
  }

  function comparePlanHref(guide) {
    const region = comparePlanRegion(guide);
    if (!region) return "";
    return `../visa/plan.html?region=${encodeURIComponent(region)}${state.lang === "en" ? "&lang=en" : ""}`;
  }

  function guideUniversities(guide) {
    const list = state.unis && Array.isArray(state.unis.universities) ? state.unis.universities : [];
    if (!list.length) return [];
    if (guide.university_country) return list.filter((uni) => uni.country === guide.university_country);
    return list.filter((uni) => uni.region_id === guide.id);
  }

  function compareUniversitiesText(guide) {
    if (guide.show_universities === false) return "—";
    const unis = guideUniversities(guide);
    if (!unis.length) return "—";
    const sep = state.lang === "zh" ? "、" : ", ";
    const names = unis.slice(0, 3).map((uni) => uni.name).join(sep);
    return `${unis.length} · ${names}${unis.length > 3 ? "…" : ""}`;
  }

  function buildCompareSummaryText(guides) {
    const lines = [`# ${t("compareTitle")}`, ""];
    const join = (values) => values.filter(Boolean).join("; ") || "—";
    for (const guide of guides) {
      lines.push(`## ${guideTitle(guide)}`, guideSub(guide), "");
      lines.push(`- **${t("compareSummary")}**: ${guideSummary(guide) || "—"}`);
      lines.push(`- **${t("compareTags")}**: ${guideTags(guide).map(tagLabel).join(" / ") || "—"}`);
      lines.push(`- **${t("compareUpdated")}**: ${guideUpdatedDate(guide) || "—"}`);
      lines.push(`- **${t("official")}**: ${(guide.official_links || []).map((link) => `${pick(link, "label")}: ${link.url}`).join("; ") || "—"}`);
      lines.push(`- **${t("types")}**: ${join((guide.types || []).map((item) => pick(item, "name")))}`);
      lines.push(`- **${t("steps")}**: ${join((guide.steps || []).map((step) => pick(step, "title")))}`);
      lines.push(`- **${t("documents")}**: ${join((guide.documents || []).map((doc) => pick(doc, "name")))}`);
      lines.push(`- **${t("compareFees")}**: ${(guide.fees && (guide.fees[state.lang] || guide.fees.zh || guide.fees.en)) || "—"}`);
      lines.push(`- **${t("compareTiming")}**: ${(guide.timing && (guide.timing[state.lang] || guide.timing.zh || guide.timing.en)) || "—"}`);
      lines.push(`- **${t("comparePlan")}**: ${comparePlanHref(guide) || "—"}`);
      lines.push(`- **${t("compareUniversities")}**: ${compareUniversitiesText(guide)}`);
      lines.push("");
    }
    return lines.join("\n") + "\n";
  }

  function fallbackCopyText(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.append(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function copyCompareSummary(guides, statusNode) {
    const text = buildCompareSummaryText(guides);
    const setStatus = (message) => {
      if (statusNode) statusNode.textContent = message;
    };
    const done = () => setStatus(t("compareCopied"));
    const fail = () => setStatus(t("compareCopyFailed"));
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        if (fallbackCopyText(text)) done();
        else fail();
      });
    } else if (fallbackCopyText(text)) done();
    else fail();
  }

  function buildCompareTable(guides) {
    const wrap = el("div", "compare-table-wrap");
    const table = document.createElement("table");
    table.className = "compare-table";
    const thead = document.createElement("thead");
    const htr = document.createElement("tr");
    htr.append(el("th", "compare-field", t("compareField")));
    for (const guide of guides) {
      const th = document.createElement("th");
      th.scope = "col";
      th.append(el("span", "compare-guide-title", guideTitle(guide)));
      th.append(el("span", "compare-guide-sub", guideSub(guide)));
      const remove = button(t("compareRemove"), "link-btn compare-remove", () => {
        const next = guides.filter((item) => item.id !== guide.id).map((item) => item.id);
        state.compareIds = next;
        if (next.length >= 2) {
          location.hash = `compare/${next.map(encodeURIComponent).join(",")}`;
        } else {
          setTab("guides");
        }
      });
      th.append(remove);
      htr.append(th);
    }
    thead.append(htr);
    table.append(thead);
    const tbody = document.createElement("tbody");
    const addRow = (label, renderCell) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = label;
      tr.append(th);
      for (const guide of guides) {
        const td = document.createElement("td");
        renderCell(td, guide);
        tr.append(td);
      }
      tbody.append(tr);
    };
    addRow(t("compareSummary"), (td, guide) => {
      td.textContent = guideSummary(guide) || "—";
    });
    addRow(t("compareTags"), (td, guide) => {
      const tags = guideTags(guide);
      if (!tags.length) {
        td.textContent = "—";
        return;
      }
      const row = el("div", "compare-tags");
      for (const tag of tags) row.append(el("span", "tag-pill", tagLabel(tag)));
      td.append(row);
    });
    addRow(t("compareUpdated"), (td, guide) => {
      td.textContent = guideUpdatedDate(guide) || pick(guide, "updated") || "—";
    });
    addRow(t("official"), (td, guide) => {
      const listEl = el("div", "compare-links");
      for (const link of guide.official_links || []) {
        const a = el("a", "compare-link", pick(link, "label") || link.url);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        listEl.append(a);
      }
      if (listEl.childNodes.length) td.append(listEl);
      else td.textContent = "—";
    });
    addRow(t("types"), (td, guide) => {
      const listEl = el("ul", "compare-list");
      for (const item of guide.types || []) listEl.append(el("li", "", pick(item, "name")));
      if (listEl.childNodes.length) td.append(listEl);
      else td.textContent = "—";
    });
    addRow(t("steps"), (td, guide) => {
      const listEl = el("ol", "compare-list compare-steps");
      for (const step of guide.steps || []) listEl.append(el("li", "", pick(step, "title")));
      if (listEl.childNodes.length) td.append(listEl);
      else td.textContent = "—";
    });
    addRow(t("documents"), (td, guide) => {
      const listEl = el("ul", "compare-list");
      for (const doc of guide.documents || []) listEl.append(el("li", "", pick(doc, "name")));
      if (listEl.childNodes.length) td.append(listEl);
      else td.textContent = "—";
    });
    addRow(t("compareFees"), (td, guide) => {
      td.textContent = (guide.fees && (guide.fees[state.lang] || guide.fees.zh || guide.fees.en)) || "—";
    });
    addRow(t("compareTiming"), (td, guide) => {
      td.textContent = (guide.timing && (guide.timing[state.lang] || guide.timing.zh || guide.timing.en)) || "—";
    });
    addRow(t("comparePlan"), (td, guide) => {
      if (!comparePlanRegion(guide)) {
        td.textContent = "—";
        return;
      }
      const a = el("a", "compare-link", t("comparePlanOpen"));
      a.href = comparePlanHref(guide);
      td.append(a);
    });
    addRow(t("compareUniversities"), (td, guide) => {
      td.textContent = compareUniversitiesText(guide);
    });
    table.append(tbody);
    wrap.append(table);
    return wrap;
  }

  function renderCompareView(rawIds) {
    view.textContent = "";
    const valid = [];
    for (const raw of rawIds || []) {
      if (valid.length >= 3) break;
      if (valid.includes(raw)) continue;
      if (state.guides.some((guide) => guide.id === raw)) valid.push(raw);
    }
    state.compareIds = valid;
    const wrap = el("div", "stack");
    wrap.append(button(`← ${t("compareBack")}`, "back-btn", () => setTab("guides")));
    if (valid.length < 2) {
      const empty = el("div", "empty-card");
      empty.append(el("p", "", t("compareNeedTwo")));
      empty.append(button(t("compareBack"), "pill-btn primary", () => setTab("guides")));
      wrap.append(empty);
      view.append(wrap);
      return;
    }
    const selected = valid.map((id) => guideById(id)).filter(Boolean);
    const head = el("section", "hero-card compare-head-card");
    head.append(el("h2", "", t("compareTitle")));
    const actions = el("div", "compare-actions");
    const status = el("p", "status-line");
    actions.append(button(t("compareCopy"), "pill-btn primary", () => copyCompareSummary(selected, status)));
    const openLink = el("a", "pill-btn", t("compareOpenFull"));
    openLink.href = `../visa/?compare=${valid.map(encodeURIComponent).join(",")}${state.lang === "en" ? "&lang=en" : ""}`;
    openLink.target = "_blank";
    openLink.rel = "noopener noreferrer";
    actions.append(openLink);
    head.append(actions, status);
    wrap.append(head);
    wrap.append(buildCompareTable(selected));
    view.append(wrap);
  }

  function filteredGuides() {
    const q = state.query.trim().toLowerCase();
    return state.guides.filter((guide) => {
      if (state.tag !== "all" && !guideTags(guide).includes(state.tag)) return false;
      if (!q) return true;
      const haystack = [
        guideTitle(guide), guideSub(guide), guideSummary(guide),
        pick(guide, "types"), pick(guide, "documents"),
        JSON.stringify(guide),
      ].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }

  function buildBrowser(limit, withCompare) {
    const wrap = el("section", "browser");
    const search = document.createElement("input");
    search.type = "search";
    search.className = "search-input";
    search.value = state.query;
    search.placeholder = t("searchPlaceholder");
    search.setAttribute("aria-label", t("searchPlaceholder"));
    const chips = el("div", "chips");
    const meta = el("p", "list-meta");
    const grid = el("div", "dest-grid");
    wrap.append(search, chips, meta, grid);

    function paint() {
      chips.textContent = "";
      for (const tag of TAGS) {
        const chip = button(tagLabel(tag), state.tag === tag ? "chip active" : "chip", () => {
          state.tag = tag;
          paint();
        });
        chips.append(chip);
      }
      const all = filteredGuides();
      const collapsed = Boolean(limit) && !state.query.trim() && state.tag === "all";
      const shown = collapsed ? all.slice(0, limit) : all;
      grid.textContent = "";
      if (!shown.length) {
        const empty = el("div", "empty-card");
        empty.append(el("p", "", t("noResults")));
        empty.append(button(t("resetFilters"), "pill-btn", () => {
          state.query = "";
          state.tag = "all";
          search.value = "";
          paint();
        }));
        grid.append(empty);
      } else {
        for (const guide of shown) grid.append(guideCard(guide, Boolean(withCompare)));
      }
      meta.textContent = collapsed && shown.length < all.length
        ? t("resultsCount").replace("{shown}", shown.length).replace("{total}", all.length)
        : t("resultsTotal").replace("{n}", all.length);
      if (collapsed && shown.length < all.length) {
        grid.append(button(t("showAll").replace("{n}", all.length), "pill-btn", () => setTab("guides")));
      }
    }

    search.addEventListener("input", () => {
      state.query = search.value;
      paint();
    });
    paint();
    return wrap;
  }

  function startWizardSection() {
    const sec = el("section", "card-section start-wizard");
    sec.append(el("h3", "", t("startTitle")));
    sec.append(el("p", "section-sub", t("startHint")));
    const grid = el("div", "wizard-grid");

    const purposeField = el("label", "wizard-field");
    purposeField.append(el("span", "", t("startPurpose")));
    const purpose = document.createElement("select");
    purpose.className = "wizard-input";
    const purposes = [
      ["visit", t("visit")],
      ["study", t("study")],
      ["work", t("work")],
      ["family", t("family")],
      ["skilled", t("skilled")],
      ["documents", state.lang === "zh" ? "出境证件" : "Exit documents"],
    ];
    for (const [value, label] of purposes) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      purpose.append(option);
    }
    purposeField.append(purpose);

    const destField = el("label", "wizard-field");
    destField.append(el("span", "", t("startDestination")));
    const destination = document.createElement("select");
    destination.className = "wizard-input";
    destField.append(destination);

    const dateField = el("label", "wizard-field");
    dateField.append(el("span", "", t("startDate")));
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.className = "wizard-input";
    dateField.append(dateInput);

    const refreshDestinations = () => {
      const selectedPurpose = purpose.value;
      const matches = state.guides.filter((g) => guideTags(g).includes(selectedPurpose));
      destination.textContent = "";
      if (!matches.length) {
        const empty = document.createElement("option");
        empty.value = "";
        empty.textContent = t("startChoose");
        destination.append(empty);
        return;
      }
      for (const g of matches) {
        const option = document.createElement("option");
        option.value = g.id;
        option.textContent = guideTitle(g);
        destination.append(option);
      }
    };
    purpose.addEventListener("change", refreshDestinations);
    refreshDestinations();

    grid.append(purposeField, destField, dateField);
    sec.append(grid);
    const action = button(t("startButton"), "pill-btn primary wizard-start", () => {
      const g = guideById(destination.value);
      if (!g) return;
      if (dateInput.value) {
        const current = readTimeline(g.id);
        writeTimeline(g.id, { date: dateInput.value, lead: current.lead || 8 });
      }
      ensureMy(g.id);
      state.query = "";
      state.tag = "all";
      goGuide(g.id);
    });
    sec.append(action);
    return sec;
  }

  function renderHome() {
    const wrap = el("div", "stack");
    const hero = el("section", "hero-card");
    hero.append(el("p", "eyebrow", state.lang === "zh" ? "易签宝 · 本地优先" : "YIQIANBAO · LOCAL-FIRST"));
    hero.append(el("h2", "", t("homeTitle")));
    hero.append(el("p", "lead", t("homeLead").replace("{n}", state.guides.length)));
    const quick = el("div", "quick-row");
    quick.append(button(`🎯 ${t("planQuick")}`, "quick-btn", () => setTab("plan")));
    quick.append(button(`📖 ${t("guidesQuick")}`, "quick-btn", () => setTab("guides")));
    quick.append(button(`📋 ${t("myQuick")}`, "quick-btn", () => setTab("my")));
    hero.append(quick);
    wrap.append(hero);
    wrap.append(startWizardSection());
    const overview = progressOverviewSection();
    if (overview) wrap.append(overview);
    wrap.append(el("h3", "list-meta", t("explore")));
    wrap.append(buildBrowser(6));
    view.append(wrap);
  }

  function renderGuides() {
    const wrap = el("div", "stack");
    const head = el("section", "card-section");
    head.append(el("h3", "", t("guidesQuick")));
    head.append(el("p", "muted", state.lang === "zh"
      ? "点击目的地查看官方入口、材料清单和时间线；进度保存在本机。"
      : "Tap a destination for official links, checklists and timelines; progress stays on this device."));
    wrap.append(head);
    const bar = el("div", "compare-bar");
    bar.id = "compare-bar";
    bar.hidden = true;
    wrap.append(bar);
    wrap.append(buildBrowser(0, true));
    view.append(wrap);
    renderCompareBar();
  }

  function renderChinaOffices(guide) {
    const data = guide.china_offices;
    const offices = data && Array.isArray(data.offices) ? data.offices : [];
    if (!offices.length) return null;
    const sec = section(t("chinaOffices"));
    const note = pick(data, "note");
    if (note) sec.append(el("p", "section-sub", note));
    if (data.verified) sec.append(el("p", "section-sub", `${t("chinaOfficesVerified")}: ${data.verified}`));
    const list = el("div", "office-list");
    for (const office of offices) {
      const card = el("div", "office-item");
      const top = el("div", "office-top");
      const city = pick(office, "city");
      const type = pick(office, "type");
      if (city) top.append(el("span", "office-city", city));
      if (type) top.append(el("span", "office-type", type));
      card.append(top);
      const name = pick(office, "name");
      if (name) card.append(el("strong", "", name));
      const address = pick(office, "address");
      if (address) card.append(el("p", "office-address", address));
      if (office.url) {
        const a = el("a", "office-source", `${t("official")} ↗`);
        a.href = office.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        card.append(a);
      }
      list.append(card);
    }
    sec.append(list);
    const issueTitle = encodeURIComponent(`Visa office address feedback: ${guideTitle(guide)}`);
    const issueBody = encodeURIComponent(`Guide: ${guide.id}\nPlease describe the incorrect or outdated office address and include the official source if possible:`);
    const report = el("a", "office-source", `${t("chinaOfficesReport")} ↗`);
    report.href = `${REPO_URL}/issues/new?title=${issueTitle}&body=${issueBody}`;
    report.target = "_blank";
    report.rel = "noopener noreferrer";
    sec.append(report);
    return sec;
  }

  function buildGuideToc(wrap, head) {
    const sections = [...wrap.querySelectorAll("section.card-section")];
    const links = [];
    sections.forEach((sec, index) => {
      const title = sec.querySelector("h3");
      if (!title) return;
      const label = title.textContent.replace(/\s*\d+\s*\/\s*\d+\s*$/, "").trim();
      if (!label || label === t("guideToc")) return;
      const id = `guide-sec-${index}`;
      sec.id = id;
      links.push({ id, label });
    });
    if (links.length < 3) return;
    const toc = section(t("guideToc"));
    toc.classList.add("guide-toc");
    const row = el("div", "toc-links");
    for (const link of links) {
      const btn = button(link.label, "toc-link", () => {
        const target = document.getElementById(link.id);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      row.append(btn);
    }
    toc.append(row);
    if (head && head.nextSibling) wrap.insertBefore(toc, head.nextSibling);
    else wrap.append(toc);
  }

  function renderGuide(guideId) {
    view.textContent = "";
    const guide = guideById(guideId);
    if (!guide) {
      const box = el("div", "stack");
      box.append(el("p", "state-msg", t("guideNotFound")));
      box.append(button(`← ${t("back")}`, "pill-btn", () => setTab("guides")));
      view.append(box);
      return;
    }
    const wrap = el("div", "stack detail");
    wrap.append(button(`← ${t("back")}`, "back-btn", () => setTab("guides")));

    const head = el("section", "detail-head");
    head.append(el("h2", "", guideTitle(guide)));
    head.append(el("p", "detail-sub", guideSub(guide)));
    const updated = pick(guide, "updated");
    if (updated) head.append(el("p", "meta", updated));
    head.append(el("p", "detail-summary", guideSummary(guide)));
    const actions = el("div", "detail-actions");
    const full = el("a", "pill-btn primary", t("openFullGuide"));
    const fullParams = new URLSearchParams({ guide: guide.id });
    if (state.lang === "en") fullParams.set("lang", "en");
    full.href = `../visa/?${fullParams.toString()}`;
    full.target = "_blank";
    full.rel = "noopener noreferrer";
    actions.append(full);
    const planRegion = guide.plan_region === null ? null : (guide.plan_region || guide.id);
    if (planRegion && state.plan && state.plan.regions && state.plan.regions[planRegion]) {
      actions.append(button(t("openPlan"), "pill-btn", () => {
        state.planRegion = planRegion;
        setTab("plan");
      }));
    }
    const pinned = readMy().includes(guide.id);
    actions.append(button(pinned ? t("inMy") : t("addMy"), pinned ? "pill-btn active" : "pill-btn", () => {
      toggleMy(guide.id);
      renderGuide(guide.id);
    }));
    head.append(actions);
    wrap.append(head);

    if ((guide.official_links || []).length) {
      const sec = section(t("official"));
      const chips = el("div", "link-chips");
      for (const link of guide.official_links) {
        const a = el("a", "official-chip", `${pick(link, "label")} ↗`);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        chips.append(a);
      }
      sec.append(chips);
      wrap.append(sec);
    }

    const officesSec = renderChinaOffices(guide);
    if (officesSec) wrap.append(officesSec);

    if ((guide.types || []).length) {
      const sec = section(t("types"));
      const list = el("div", "type-list");
      for (const item of guide.types) {
        const row = el("div", "type-item");
        row.append(el("strong", "", pick(item, "name")));
        row.append(el("p", "", pick(item, "desc")));
        list.append(row);
      }
      sec.append(list);
      wrap.append(sec);
    }

    const deepSec = renderDeepService(guide);
    if (deepSec) wrap.append(deepSec);
    const inviteSec = renderInvitationSection(guide);
    if (inviteSec) wrap.append(inviteSec);
    const adminSec = renderAdminProcessing(guide);
    if (adminSec) wrap.append(adminSec);
    const purposesSec = renderB1B2Purposes(guide);
    if (purposesSec) wrap.append(purposesSec);

    if ((guide.documents || []).length) wrap.append(renderChecklist(guide));
    const leaveSec = renderStudentLeaveLetter(guide);
    if (leaveSec) wrap.append(leaveSec);
    if ((guide.steps || []).length) wrap.append(renderTimeline(guide));

    if ((guide.steps || []).length) {
      const sec = section(t("steps"));
      const list = el("ol", "step-list");
      guide.steps.forEach((step, i) => {
        const li = el("li", "step-item");
        li.append(el("span", "step-num", String(i + 1)));
        const body = el("div");
        body.append(el("strong", "", pick(step, "title")));
        body.append(el("p", "", pick(step, "detail")));
        li.append(body);
        list.append(li);
      });
      sec.append(list);
      wrap.append(sec);
    }

    if (state.unis && state.unis.universities && guide.show_universities !== false) {
      const matches = state.unis.universities.filter((u) => {
        if (u.region_id === guide.id) return true;
        if (guide.university_country && (u.country === guide.university_country || u.country_zh === guide.university_country)) return true;
        return false;
      });
      if (matches.length) {
        const sec = section(t("universities"));
        sec.append(el("p", "section-sub", state.lang === "zh"
          ? `${state.unis.ranking} 中该地区的部分高校；完整表格见完整指南。`
          : `Selected universities in this destination from ${state.unis.ranking}; see the full guide for the table.`));
        const list = el("div", "type-list");
        for (const uni of matches.slice(0, 6)) {
          const row = el("div", "type-item");
          row.append(el("strong", "", `#${uni.rank_display || uni.rank} ${uni.name}`));
          row.append(el("p", "", [uni.city, state.lang === "zh" ? uni.country_zh : uni.country].filter(Boolean).join(" · ")));
          list.append(row);
        }
        sec.append(list);
        wrap.append(sec);
      }
    }

    if ((guide.faq || []).length) {
      const sec = section(t("faq"));
      const list = el("div", "faq-list");
      for (const item of guide.faq) {
        const details = document.createElement("details");
        details.className = "faq-item";
        details.append(el("summary", "", pick(item, "q")));
        details.append(el("p", "", pick(item, "a")));
        list.append(details);
      }
      sec.append(list);
      wrap.append(sec);
    }

    buildGuideToc(wrap, head);
    view.append(wrap);
  }

  function renderChecklist(guide) {
    const docs = guide.documents || [];
    let checked = readChecks(guide.id).filter((i) => i >= 0 && i < docs.length);
    const sec = el("section", "card-section");
    const h = el("h3");
    h.append(document.createTextNode(t("documents")));
    const count = el("span", "count");
    h.append(count);
    sec.append(h);
    const list = el("ul", "check-list");

    function paintCount() {
      count.textContent = `${checked.length}/${docs.length}`;
    }

    docs.forEach((doc, index) => {
      const li = el("li", "check-item");
      const label = el("label", "check-label");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = checked.includes(index);
      li.classList.toggle("done", cb.checked);
      const text = el("span", "check-text");
      text.append(el("strong", "", pick(doc, "name")));
      text.append(el("span", "", pick(doc, "detail")));
      cb.addEventListener("change", () => {
        if (cb.checked) {
          if (!checked.includes(index)) checked = checked.concat(index);
        } else {
          checked = checked.filter((i) => i !== index);
        }
        checked.sort((a, b) => a - b);
        writeChecks(guide.id, checked);
        if (checked.length) ensureMy(guide.id);
        li.classList.toggle("done", cb.checked);
        paintCount();
      });
      label.append(cb, text);
      li.append(label);
      list.append(li);
    });
    paintCount();
    sec.append(list);
    const actions = el("div", "check-actions");
    actions.append(button(t("clearChecked"), "pill-btn", () => {
      checked = [];
      writeChecks(guide.id, checked);
      renderGuide(guide.id);
    }));
    sec.append(actions);
    return sec;
  }

  function buildTimelineIcs(guide, rows, date, lead) {
    if (!window.TWIFATimelineIcs || !rows.length) return "";
    const source = (guide.official_links || [])[0];
    const official = source && source.url ? source.url : "";
    const events = rows.map((row, index) => {
      const step = (guide.steps || [])[index] || {};
      const detail = pick(step, "detail");
      const description = [
        detail,
        `${t("startDate")}: ${date}`,
        `${t("leadWeeks")}: ${lead}`,
        official,
      ].filter(Boolean).join("\n");
      return {
        uid: `yqbao-${guide.id}-${row.date.replace(/-/g, "")}-${index}@theworldisflatagain`,
        date: row.date,
        summary: `${guideTitle(guide)} · ${row.title}`,
        description,
      };
    });
    return window.TWIFATimelineIcs.build({ name: `${guideTitle(guide)} — ${t("timeline")}`, events });
  }

  function renderDeepService(guide) {
    const data = guide.deep_service;
    if (!data) return null;
    const sec = section(pick(data, "title") || t("deepService"));
    sec.classList.add("deep-service");
    const intro = pick(data, "intro");
    if (intro) sec.append(el("p", "section-sub", intro));
    if (Array.isArray(data.sections) && data.sections.length) {
      const grid = el("div", "invite-grid");
      for (const group of data.sections) {
        const card = el("div", "invite-card");
        card.append(el("h4", "", pick(group, "title")));
        const list = el("div", "invite-list");
        for (const item of group.items || []) {
          const row = el("div", "invite-item");
          row.append(el("p", "invite-note", item[state.lang] || item.zh || item.en || ""));
          list.append(row);
        }
        card.append(list);
        grid.append(card);
      }
      sec.append(grid);
    }
    const reminders = el("ul", "invite-reminders");
    for (const reminder of data.reminders || []) {
      reminders.append(el("li", "", reminder[state.lang] || reminder.zh || reminder.en || ""));
    }
    if (reminders.childNodes.length) sec.append(reminders);
    return sec;
  }

  function renderInvitationSection(guide) {
    const data = guide.invitation_letters;
    if (!data) return null;
    const sec = section(pick(data, "title") || t("invitationLetters"));
    const intro = pick(data, "intro");
    if (intro) sec.append(el("p", "section-sub", intro));
    const grid = el("div", "invite-grid");
    for (const group of data.groups || []) {
      const card = el("div", "invite-card");
      card.append(el("h4", "", pick(group, "title")));
      const list = el("div", "invite-list");
      for (const item of group.items || []) {
        const row = el("div", "invite-item");
        row.append(el("strong", "", pick(item, "name")));
        if (item.url) {
          const a = el("a", "invite-site", `${t("invitationSite")} ↗`);
          a.href = item.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          row.append(a);
        }
        const meta = [pick(item, "city"), pick(item, "dates")].filter(Boolean).join(" · ");
        if (meta) row.append(el("span", "invite-meta", meta));
        const statusLead = [pick(item, "status"), pick(item, "lead")].filter(Boolean).join(" · ");
        if (statusLead) row.append(el("span", "invite-meta invite-status", statusLead));
        const apply = pick(item, "apply");
        if (apply) row.append(el("p", "invite-note invite-apply", `${t("invitationApply")}: ${apply}`));
        const note = pick(item, "note");
        if (note) row.append(el("p", "invite-note", note));
        list.append(row);
      }
      card.append(list);
      grid.append(card);
    }
    sec.append(grid);
    const reminders = el("ul", "invite-reminders");
    for (const reminder of data.reminders || []) {
      reminders.append(el("li", "", reminder[state.lang] || reminder.zh || reminder.en || ""));
    }
    if (reminders.childNodes.length) sec.append(reminders);
    return sec;
  }

  function renderAdminProcessing(guide) {
    const data = guide.administrative_processing;
    if (!data) return null;
    const sec = section(pick(data, "title") || t("adminProcessing"));
    const summary = pick(data, "summary");
    if (summary) sec.append(el("p", "section-sub", summary));
    if (Array.isArray(data.sections) && data.sections.length) {
      const grid = el("div", "invite-grid");
      for (const group of data.sections) {
        const card = el("div", "invite-card");
        card.append(el("h4", "", pick(group, "title")));
        const list = el("div", "invite-list");
        for (const item of group.items || []) {
          const row = el("div", "invite-item");
          row.append(el("p", "invite-note", item[state.lang] || item.zh || item.en || ""));
          list.append(row);
        }
        card.append(list);
        grid.append(card);
      }
      sec.append(grid);
    }
    if (data.sample_answers) {
      const box = el("div", "sample-box");
      box.append(el("h4", "", pick(data.sample_answers, "title")));
      const note = pick(data.sample_answers, "note");
      if (note) box.append(el("p", "sample-note", note));
      for (const item of data.sample_answers.items || []) {
        const answer = el("div", "sample-answer");
        answer.append(el("strong", "", pick(item, "title")));
        answer.append(el("p", "sample-text", item[state.lang] || item.en || item.zh || ""));
        box.append(answer);
      }
      sec.append(box);
    }
    return sec;
  }

  function renderB1B2Purposes(guide) {
    const data = guide.b1b2_purposes;
    if (!data) return null;
    const sec = section(pick(data, "title") || t("b1b2Purposes"));
    const intro = pick(data, "intro");
    if (intro) sec.append(el("p", "section-sub", intro));
    if (Array.isArray(data.groups) && data.groups.length) {
      const grid = el("div", "invite-grid");
      for (const group of data.groups) {
        const card = el("div", "invite-card");
        card.append(el("h4", "", pick(group, "title")));
        const list = el("div", "invite-list");
        for (const item of group.items || []) {
          const row = el("div", "invite-item");
          row.append(el("p", "invite-note", item[state.lang] || item.zh || item.en || ""));
          list.append(row);
        }
        card.append(list);
        grid.append(card);
      }
      sec.append(grid);
    }
    if (Array.isArray(data.reminders) && data.reminders.length) {
      const ul = el("ul", "invite-reminders");
      for (const reminder of data.reminders) {
        ul.append(el("li", "", reminder[state.lang] || reminder.zh || reminder.en || ""));
      }
      sec.append(ul);
    }
    return sec;
  }

  function renderStudentLeaveLetter(guide) {
    const data = guide.student_leave_letter;
    if (!data) return null;
    const sec = section(pick(data, "title") || t("studentLeaveLetter"));
    const intro = pick(data, "intro");
    if (intro) sec.append(el("p", "section-sub", intro));
    const blocks = [
      ["studentTemplateEn", data.template_en],
      ["studentTemplateZh", data.template_zh],
    ];
    for (const [key, text] of blocks) {
      if (!text) continue;
      const box = el("div", "template-box");
      box.append(el("h4", "", t(key)));
      box.append(el("pre", "template-text", text));
      sec.append(box);
    }
    if (Array.isArray(data.tips) && data.tips.length) {
      const ul = el("ul", "invite-reminders");
      for (const tip of data.tips) {
        ul.append(el("li", "", tip[state.lang] || tip.zh || tip.en || ""));
      }
      sec.append(ul);
    }
    return sec;
  }

  function renderTimeline(guide) {
    const sec = section(t("timeline"));
    sec.append(el("p", "section-sub", t("timelineHint")));
    const saved = readTimeline(guide.id);
    const grid = el("div", "field-grid");

    const dateField = el("div", "field");
    const dateLabel = el("label", "", t("startDate"));
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.value = saved.date || "";
    dateField.append(dateLabel, dateInput);

    const leadField = el("div", "field");
    const leadLabel = el("label", "", t("leadWeeks"));
    const leadInput = document.createElement("input");
    leadInput.type = "number";
    leadInput.min = "1";
    leadInput.max = "52";
    leadInput.value = String(saved.lead || 8);
    leadField.append(leadLabel, leadInput);

    grid.append(dateField, leadField);
    sec.append(grid);
    const empty = el("p", "muted", t("timelineEmpty"));
    const list = el("ol", "timeline-list");
    let latestRows = [];

    const icsBtn = button(t("timelineIcs"), "pill-btn timeline-ics-btn", () => {
      const lead = Math.min(52, Math.max(1, Math.round(Number(leadInput.value) || 8)));
      const ics = buildTimelineIcs(guide, latestRows, dateInput.value, lead);
      if (!ics) return;
      downloadLocalFile(
        window.TWIFATimelineIcs.filename(guide.id, dateInput.value, state.lang),
        ics,
        "text/calendar;charset=utf-8",
      );
    });
    icsBtn.disabled = true;
    const actions = el("div", "timeline-actions");
    actions.append(icsBtn);

    function update() {
      const lead = Math.min(52, Math.max(1, Math.round(Number(leadInput.value) || 8)));
      const value = { date: dateInput.value, lead };
      writeTimeline(guide.id, value);
      const rows = computeTimeline(guide, value.date, lead);
      latestRows = rows;
      icsBtn.disabled = !rows.length;
      list.textContent = "";
      empty.hidden = rows.length > 0;
      for (const row of rows) {
        const li = el("li", "timeline-item");
        li.append(el("b", "", row.date));
        li.append(el("span", "", row.title));
        list.append(li);
      }
    }

    dateInput.addEventListener("change", () => {
      if (dateInput.value) ensureMy(guide.id);
      update();
    });
    leadInput.addEventListener("change", update);
    sec.append(empty, list, actions);
    update();
    return sec;
  }

  function renderMy() {
    const wrap = el("div", "stack");
    const head = el("section", "hero-card");
    head.append(el("h2", "", t("myTitle")));
    head.append(el("p", "lead", t("myLead")));
    wrap.append(head);
    const ids = localProgressIds();
    const list = sortProgressGuides(state.guides.filter((g) => ids.has(g.id)));
    if (!list.length) {
      const empty = el("div", "empty-card");
      empty.append(el("p", "", t("myEmpty")));
      empty.append(button(t("goGuides"), "pill-btn primary", () => setTab("guides")));
      wrap.append(empty);
    } else {
      const grid = el("div", "dest-grid");
      for (const guide of list) grid.append(progressCard(guide));
      wrap.append(grid);
    }
    view.append(wrap);
  }

  function renderPlan() {
    const plan = state.plan;
    const wrap = el("div", "stack");
    const intro = el("section", "hero-card");
    intro.append(el("p", "eyebrow", t("planEyebrow")));
    intro.append(el("h2", "", t("planTitle")));
    intro.append(el("p", "lead", t("planLead")));
    const full = el("a", "pill-btn primary", t("openFullPlan"));
    const params = new URLSearchParams({ region: state.planRegion, goal: state.planGoal });
    if (state.lang === "en") params.set("lang", "en");
    full.href = `../visa/plan.html?${params.toString()}`;
    full.target = "_blank";
    full.rel = "noopener noreferrer";
    full.style.marginTop = "13px";
    intro.append(full);
    intro.append(el("p", "muted", t("planDisclaimer")));
    wrap.append(intro);

    if (!plan || !plan.questions || !plan.regions) {
      wrap.append(el("p", "state-msg", t("loadError")));
      view.append(wrap);
      return;
    }

    const controls = el("section", "card-section plan-controls");
    const grid = el("div", "field-grid");
    const regionField = el("div", "field");
    const regionLabel = el("label", "", t("destination"));
    const regionSelect = document.createElement("select");
    for (const opt of plan.questions.region.options) {
      const o = document.createElement("option");
      o.value = opt.id;
      o.textContent = pick(opt, "label");
      o.selected = opt.id === state.planRegion;
      regionSelect.append(o);
    }
    regionField.append(regionLabel, regionSelect);
    const goalField = el("div", "field");
    const goalLabel = el("label", "", t("goal"));
    const goalSelect = document.createElement("select");
    for (const opt of plan.questions.goal.options) {
      const o = document.createElement("option");
      o.value = opt.id;
      o.textContent = pick(opt, "label");
      o.selected = opt.id === state.planGoal;
      goalSelect.append(o);
    }
    goalField.append(goalLabel, goalSelect);
    grid.append(regionField, goalField);
    controls.append(grid);
    regionSelect.addEventListener("change", () => {
      state.planRegion = regionSelect.value;
      renderPlan();
      window.scrollTo(0, 0);
    });
    goalSelect.addEventListener("change", () => {
      state.planGoal = goalSelect.value;
      renderPlan();
      window.scrollTo(0, 0);
    });
    wrap.append(controls);

    const region = plan.regions[state.planRegion];
    const pathways = ((region && region.pathways) || []).filter((p) => p.goal === state.planGoal);
    if (!pathways.length) {
      const empty = el("div", "empty-card");
      empty.append(el("p", "", t("noPathway")));
      wrap.append(empty);
    }
    for (const pathway of pathways) {
      const sec = el("section", "card-section pathway-card");
      sec.append(el("h3", "", pick(pathway, "title")));
      sec.append(el("p", "", pick(pathway, "summary")));
      const verify = pathway[`verify_${state.lang}`] || pathway.verify_zh || [];
      if (verify.length) {
        sec.append(el("h3", "", t("verify")));
        const ul = el("ul", "verify-list");
        for (const item of verify) ul.append(el("li", "", item));
        sec.append(ul);
      }
      const a = el("a", "pill-btn primary", `${t("official")} ↗`);
      a.href = pathway.official_url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      sec.append(a);
      wrap.append(sec);
    }

    const routes = region && region.graduate_routes;
    if ((state.planGoal === "study" || state.planGoal === "work") && routes && (routes.steps || []).length) {
      const sec = el("section", "card-section");
      sec.append(el("h3", "", t("graduate")));
      sec.append(el("p", "section-sub", pick(routes, "note")));
      const list = el("ol", "step-list");
      routes.steps.forEach((step, i) => {
        const li = el("li", "step-item");
        li.append(el("span", "step-num", String(i + 1)));
        const body = el("div");
        body.append(el("strong", "", pick(step, "title")));
        body.append(el("p", "", pick(step, "summary")));
        if (step.official_url) {
          const a = el("a", "", `${t("official")} ↗`);
          a.href = step.official_url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.style.display = "inline-block";
          a.style.marginTop = "6px";
          a.style.fontSize = "12px";
          a.style.color = "var(--accent)";
          body.append(a);
        }
        li.append(body);
        list.append(li);
      });
      sec.append(list);
      wrap.append(sec);
    }

    view.append(wrap);
  }

  function localStats() {
    let checks = 0;
    let timelines = 0;
    for (const g of state.guides) {
      checks += readChecks(g.id).length;
      if (readTimeline(g.id).date) timelines += 1;
    }
    return { my: readMy().length, checks, timelines };
  }

  function downloadLocalFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    if (window.TWIFAShare) { window.TWIFAShare.saveBlob(filename, blob); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  function exportLocalBackup() {
    if (!window.TWIFABackup) {
      state.moreStatus = t("backupInvalid");
      renderView();
      return;
    }
    const data = window.TWIFABackup.collect();
    const today = new Date().toISOString().slice(0, 10);
    downloadLocalFile(
      `twifa-local-backup-${today}.json`,
      JSON.stringify(data, null, 2) + "\n",
      "application/json;charset=utf-8",
    );
    state.moreStatus = t("backupExported");
    renderView();
  }

  function applyLocalImport(mode) {
    if (!state.pendingImport || !window.TWIFABackup) return;
    try {
      const backup = state.pendingImport;
      window.TWIFABackup.apply(backup, mode);
      state.pendingImport = null;
      const statusKey = mode === "merge" ? "backupMerged" : "backupReplaced";
      if (backup.lang && backup.lang !== state.lang) setLang(backup.lang);
      state.moreStatus = t(statusKey);
      renderView();
    } catch {
      state.pendingImport = null;
      state.moreStatus = t("backupInvalid");
      renderView();
    }
  }

  async function handleLocalImport(file) {
    if (!file || !window.TWIFABackup) return;
    try {
      const text = await file.text();
      state.pendingImport = window.TWIFABackup.parse(text);
      state.moreStatus = t("backupReady");
      renderView();
    } catch {
      state.pendingImport = null;
      state.moreStatus = t("backupInvalid");
      renderView();
    }
  }

  function clearLocalData() {
    if (!window.confirm(t("clearConfirm"))) return;
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key === MY_KEY || key.startsWith(CHECK_PREFIX) || key.startsWith(TIMELINE_PREFIX)) keys.push(key);
    }
    for (const key of keys) localStorage.removeItem(key);
    state.moreStatus = t("cleared");
    renderView();
  }

  function readLockConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCK_KEY) || "null");
      if (raw && raw.enabled && typeof raw.salt === "string" && typeof raw.hash === "string") return raw;
    } catch {
      // Ignore malformed lock data.
    }
    return null;
  }

  function isSessionUnlocked() {
    try {
      return sessionStorage.getItem(UNLOCK_SESSION) === "1";
    } catch {
      return false;
    }
  }

  function setSessionUnlocked(value) {
    try {
      if (value) sessionStorage.setItem(UNLOCK_SESSION, "1");
      else sessionStorage.removeItem(UNLOCK_SESSION);
    } catch {
      // Ignore storage errors.
    }
  }

  function randomSalt() {
    const bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function hashPin(pin, salt) {
    const text = `${salt}:${pin}`;
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
      try {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
      } catch {
        // Fall back to a lightweight hash if Web Crypto is unavailable.
      }
    }
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
  }

  function showLockScreen(config) {
    return new Promise((resolve) => {
      const overlay = el("div", "app-lock");
      const card = el("div", "app-lock-card");
      card.append(el("h2", "", t("lockUnlockTitle")));
      card.append(el("p", "muted", t("lockUnlockLead")));
      const input = document.createElement("input");
      input.type = "password";
      input.className = "app-lock-input";
      input.inputMode = "numeric";
      input.maxLength = 6;
      input.autocomplete = "off";
      input.placeholder = t("lockPlaceholder");
      const error = el("p", "status-line app-lock-error", "");
      const actions = el("div", "lock-actions");
      const unlock = button(t("lockUnlock"), "pill-btn primary", async () => {
        const pin = String(input.value || "").trim();
        if (!/^\d{4,6}$/.test(pin)) {
          error.textContent = t("lockInvalid");
          return;
        }
        const digest = await hashPin(pin, config.salt);
        if (digest !== config.hash) {
          error.textContent = t("lockWrong");
          input.value = "";
          input.focus();
          return;
        }
        setSessionUnlocked(true);
        overlay.remove();
        resolve(true);
      });
      const forgot = button(t("lockForgot"), "pill-btn danger", () => {
        if (!window.confirm(t("lockResetConfirm"))) return;
        try {
          localStorage.clear();
        } catch {
          // Ignore storage errors.
        }
        setSessionUnlocked(false);
        overlay.remove();
        location.reload();
      });
      actions.append(unlock);
      card.append(input, error, actions, forgot);
      overlay.append(card);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          unlock.click();
        }
      });
      document.body.append(overlay);
      input.focus();
    });
  }

  async function ensureUnlocked() {
    const config = readLockConfig();
    if (!config) return true;
    if (isSessionUnlocked()) return true;
    return showLockScreen(config);
  }

  function isStandaloneMode() {
    return Boolean(
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
      || navigator.standalone === true,
    );
  }

  function isIosDevice() {
    const ua = navigator.userAgent || "";
    return /iphone|ipad|ipod/i.test(ua)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  async function promptInstall() {
    const promptEvent = state.installPrompt;
    if (!promptEvent) return;
    try {
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      state.installPrompt = null;
      state.pwaStatus = choice && choice.outcome === "accepted" ? t("installAccepted") : t("installDismissed");
    } catch {
      state.installPrompt = null;
      state.pwaStatus = t("installUnavailable");
    }
    if (state.loaded && state.tab === "more") renderView();
  }

  function renderPwaNotices() {
    const host = document.getElementById("pwa-notices");
    if (!host) return;
    host.textContent = "";
    if (state.offline) {
      host.append(el("div", "notice notice-offline", t("offlineNotice")));
    }
    if (state.updateAvailable) {
      const notice = el("div", "notice notice-update");
      notice.append(el("span", "notice-text", t("updateAvailable")));
      notice.append(button(t("refreshNow"), "pill-btn primary", () => location.reload()));
      host.append(notice);
    }
    host.hidden = !host.childNodes.length;
  }

  function setupServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    let hadController = Boolean(navigator.serviceWorker.controller);
    const showUpdate = () => {
      if (!hadController || state.updateAvailable) return;
      state.updateAvailable = true;
      renderPwaNotices();
    };
    navigator.serviceWorker.register("sw.js").then((registration) => {
      if (registration.waiting && hadController) showUpdate();
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed") showUpdate();
        });
      });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) {
        hadController = true;
        return;
      }
      showUpdate();
    });
  }

  function renderMore() {
    const wrap = el("div", "stack");
    const head = el("section", "hero-card");
    head.append(el("h2", "", t("moreTitle")));
    head.append(el("p", "lead", t("moreLead")));
    wrap.append(head);

    const install = section(t("installTitle"));
    if (isStandaloneMode() || state.installed) {
      install.append(el("p", "muted", t("installStandalone")));
    } else if (isIosDevice()) {
      install.append(el("p", "muted", t("installIos")));
    } else if (state.installPrompt) {
      install.append(el("p", "muted", t("installText")));
      install.append(button(t("installBtn"), "pill-btn primary", promptInstall));
    } else {
      install.append(el("p", "muted", t("installUnavailable")));
    }
    if (state.pwaStatus) install.append(el("p", "status-line", state.pwaStatus));
    wrap.append(install);

    const lockSec = section(t("lockTitle"));
    lockSec.append(el("p", "section-sub", t("lockLead")));
    const lockConfig = readLockConfig();
    if (lockConfig) {
      lockSec.append(el("p", "status-line", t("lockEnabled")));
      const lockActions = el("div", "lock-actions");
      lockActions.append(button(t("lockNow"), "pill-btn", () => {
        setSessionUnlocked(false);
        location.reload();
      }));
      lockActions.append(button(t("lockDisable"), "pill-btn danger", () => {
        if (!window.confirm(t("lockDisableConfirm"))) return;
        try {
          localStorage.removeItem(LOCK_KEY);
        } catch {
          // Ignore storage errors.
        }
        setSessionUnlocked(true);
        state.moreStatus = t("lockDisabled");
        renderView();
      }));
      lockSec.append(lockActions);
    } else {
      const lockInput = document.createElement("input");
      lockInput.type = "password";
      lockInput.className = "lock-input";
      lockInput.inputMode = "numeric";
      lockInput.maxLength = 6;
      lockInput.autocomplete = "off";
      lockInput.placeholder = t("lockPlaceholder");
      const lockActions = el("div", "lock-actions");
      lockActions.append(lockInput, button(t("lockSet"), "pill-btn primary", async () => {
        const pin = String(lockInput.value || "").trim();
        if (!/^\d{4,6}$/.test(pin)) {
          state.moreStatus = t("lockInvalid");
          renderView();
          return;
        }
        const salt = randomSalt();
        const hash = await hashPin(pin, salt);
        try {
          localStorage.setItem(LOCK_KEY, JSON.stringify({ enabled: true, salt, hash }));
        } catch {
          state.moreStatus = t("storageUnavailable") || "";
          renderView();
          return;
        }
        setSessionUnlocked(true);
        state.moreStatus = t("lockEnabled");
        renderView();
      }));
      lockSec.append(lockActions);
    }
    wrap.append(lockSec);

    const links = section(t("moreTitle"));
    const list = el("div", "link-list");
    const rows = [
      [t("fullVisa"), "../visa/", "↗"],
      [t("fullPlan"), "../visa/plan.html", "↗"],
      [t("formReference"), "../visa/form.html", "↗"],
      [t("scanTool"), "../visa/scan.html", "↗"],
      [t("interviewPrep"), "../visa/interview.html", "↗"],
      [t("letterTemplates"), "../visa/letters.html", "↗"],
      [t("prepareCenter"), "../visa/prepare.html", "↗"],
      [t("statusTracker"), "../visa/status.html", "↗"],
      [t("worldMap"), "../world/", "↗"],
      [t("homePage"), "../", "↗"],
      [t("repo"), REPO_URL, "↗"],
    ];
    for (const [label, href, hint] of rows) {
      const a = el("a", "link-row");
      a.href = href;
      if (href.startsWith("http")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.append(el("span", "", label));
      a.append(el("span", "", hint));
      list.append(a);
    }
    links.append(list);
    wrap.append(links);

    const privacy = section(t("privacyTitle"));
    privacy.append(el("p", "muted", t("privacyText")));
    wrap.append(privacy);

    const disclaimer = section(t("disclaimerTitle"));
    disclaimer.append(el("p", "muted", t("disclaimerText")));
    wrap.append(disclaimer);

    const data = section(t("dataTitle"));
    const stats = localStats();
    data.append(el("p", "muted", t("dataText")
      .replace("{my}", stats.my)
      .replace("{checks}", stats.checks)
      .replace("{timelines}", stats.timelines)));
    data.append(el("p", "backup-note", t("backupNote")));
    const actions = el("div", "backup-actions");
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json,application/json";
    fileInput.hidden = true;
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = "";
      if (file) handleLocalImport(file);
    });
    const importBtn = button(t("importLocal"), "pill-btn", () => fileInput.click());
    actions.append(
      button(t("exportLocal"), "pill-btn", exportLocalBackup),
      importBtn,
      button(t("clearLocal"), "pill-btn danger", clearLocalData),
      fileInput,
    );
    data.append(actions);
    if (state.pendingImport && window.TWIFABackup) {
      const s = window.TWIFABackup.summary(state.pendingImport);
      const preview = el("div", "import-preview");
      preview.append(el(
        "p",
        "import-preview-text",
        t("backupPreview")
          .replace("{lists}", s.checklistGuides)
          .replace("{items}", s.checklistItems)
          .replace("{timelines}", s.timelines)
          .replace("{my}", s.my)
          .replace("{profile}", s.profileFields)
          .replace("{interview}", s.interviewAnswers)
          .replace("{checked}", s.interviewChecked)
          .replace("{letters}", s.lettersFields)
          .replace("{status}", s.statusRecords),
      ));
      const importActions = el("div", "import-actions");
      importActions.append(
        button(t("backupMerge"), "pill-btn primary", () => applyLocalImport("merge")),
        button(t("backupReplace"), "pill-btn", () => applyLocalImport("replace")),
        button(t("backupCancel"), "pill-btn", () => {
          state.pendingImport = null;
          state.moreStatus = "";
          renderView();
        }),
      );
      preview.append(importActions);
      data.append(preview);
    }
    if (state.moreStatus) data.append(el("p", "status-line", state.moreStatus));
    wrap.append(data);

    view.append(wrap);
  }

  async function loadJSON(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    return res.json();
  }

  async function loadData() {
    view.textContent = "";
    view.append(el("p", "state-msg", t("loading")));
    try {
      const [guides, plan, unis] = await Promise.all([
        loadJSON("../visa/data/guides.json"),
        loadJSON("../visa/data/plan.json"),
        loadJSON("../visa/data/universities.json").catch(() => null),
      ]);
      state.guides = Array.isArray(guides.guides) ? guides.guides : [];
      state.plan = plan;
      state.unis = unis;
      const regionIds = Object.keys((plan && plan.regions) || {});
      if (!state.planRegion || !regionIds.includes(state.planRegion)) {
        state.planRegion = regionIds[0] || "";
      }
      state.loaded = true;
      renderRoute();
    } catch {
      view.textContent = "";
      const box = el("div", "empty-card");
      box.append(el("p", "", t("loadError")));
      const retry = button(t("retry"), "pill-btn primary", loadData);
      box.append(retry);
      view.append(box);
    }
  }

  function init() {
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored === "en" || stored === "zh") state.lang = stored;
    } catch {
      /* ignore */
    }
    const qp = new URLSearchParams(location.search);
    const langParam = qp.get("lang");
    if (langParam === "en" || langParam === "zh") state.lang = langParam;
    applyStatic();
    if (langBtn) {
      langBtn.addEventListener("click", () => setLang(state.lang === "zh" ? "en" : "zh"));
    }
    for (const tab of document.querySelectorAll(".tab")) {
      tab.addEventListener("click", () => setTab(tab.dataset.tab));
    }
    window.addEventListener("hashchange", () => {
      if (state.loaded) renderRoute();
    });
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      state.installPrompt = event;
      if (state.loaded && state.tab === "more") renderView();
    });
    window.addEventListener("appinstalled", () => {
      state.installed = true;
      state.installPrompt = null;
      state.pwaStatus = "";
      if (state.loaded && state.tab === "more") renderView();
    });
    window.addEventListener("offline", () => {
      state.offline = true;
      renderPwaNotices();
    });
    window.addEventListener("online", () => {
      state.offline = false;
      renderPwaNotices();
    });
    renderPwaNotices();
    setupServiceWorker();
    ensureUnlocked().then((unlocked) => {
      if (unlocked) loadData();
    });
  }

  init();
})();

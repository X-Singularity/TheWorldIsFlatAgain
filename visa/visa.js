// Visa application guides: static data + client-side language and guide switcher.
// General information only; every guide links to official sources.
(() => {
  "use strict";

  const KEY = "usaciv.lang";
  const CHECK_PREFIX = "twifa.checklist.v1.";
  const TIMELINE_PREFIX = "twifa.timeline.v1.";
  const qp = new URLSearchParams(location.search);
  const stored = localStorage.getItem(KEY);
  let lang = qp.get("lang") === "zh" || qp.get("lang") === "en"
    ? qp.get("lang")
    : stored === "zh" || stored === "en"
      ? stored
      : "zh";
  if (qp.get("lang") === "zh" || qp.get("lang") === "en") localStorage.setItem(KEY, lang);

  const LABEL = {
    official: { zh: "官方入口", en: "Official links" },
    portals: { zh: "主要目的国官方入口", en: "Main destination-country portals" },
    portalsNote: { zh: "申根区各国签证中心、预约平台和材料清单按目的国/领区不同；以下为主要目的地官方入口示例，其他国家请查其驻华使领馆官网。", en: "Visa centres, appointment platforms and checklists differ by destination country and consular district; below are sample official portals for main destinations. For other countries, check the relevant mission in China." },
    extended: { zh: "扩展资料", en: "Further reading" },
    officialSource: { zh: "官方来源", en: "Official source" },
    eligibility: { zh: "适用人群与基本条件", en: "Who can apply and basic requirements" },
    deepService: { zh: "深度服务：申请策略与材料主线", en: "Deep service: application strategy and evidence" },
    invitationLetters: { zh: "展会/会议签证支持信（邀请函）", en: "Trade show / conference visa support letters" },
    invitationApply: { zh: "申请方式", en: "How to apply" },
    invitationSite: { zh: "官网", en: "Website" },
    adminProcessing: { zh: "行政审核（Administrative Processing / 221(g)）", en: "Administrative Processing (221(g))" },
    b1b2Purposes: { zh: "B1/B2 常见合法目的", en: "Common legitimate B1/B2 purposes" },
    studentLeaveLetter: { zh: "在读学生准假证明（英文模板）", en: "Student leave approval letter (English template)" },
    studentTemplateEn: { zh: "英文模板（打印给学校盖章）", en: "English template (print and have the school seal it)" },
    studentTemplateZh: { zh: "中文对照（给学校老师看）", en: "Chinese reference (for school staff)" },
    appointment: { zh: "领区与预约提示", en: "Consular districts and appointments" },
    appointmentDistricts: { zh: "领区/受理地点", en: "Consular district / where to apply" },
    appointmentBooking: { zh: "预约与递交", en: "Appointment and submission" },
    appointmentNote: { zh: "注意", en: "Note" },
    chinaOffices: { zh: "中国大陆使领馆/签证申请中心", en: "Embassies, consulates and visa application centres in mainland China" },
    chinaOfficeAddress: { zh: "地址", en: "Address" },
    chinaOfficesVerified: { zh: "核验日期", en: "Addresses checked" },
    chinaOfficesReport: { zh: "地址有误？提交反馈", en: "Report an address issue" },
    types: { zh: "常见签证类别", en: "Common visa categories" },
    steps: { zh: "办理步骤", en: "Application steps" },
    documents: { zh: "材料清单", en: "Document checklist" },
    feesTiming: { zh: "费用与审理时间", en: "Fees and processing time" },
    fees: { zh: "费用说明", en: "Fees" },
    timing: { zh: "审理时间", en: "Processing time" },
    afterArrival: { zh: "入境后与停留期间", en: "After arrival and while staying" },
    faq: { zh: "常见问题", en: "Frequently asked questions" },
    notes: { zh: "注意事项", en: "Important notes" },
    universities: { zh: "本地区 QS 前 100 大学", en: "QS top-100 universities in this region" },
    universitiesEmpty: { zh: "本地区没有位于 QS 世界大学排名全球前 100 的大学。", en: "No QS World University Rankings top-100 university is located in this region." },
    universitiesSource: { zh: "排名来源：QS World University Rankings", en: "Ranking source: QS World University Rankings" },
    retrieved: { zh: "整理日期", en: "Retrieved" },
    prepared: { zh: "已勾选", en: "ticked" },
    checklistNote: { zh: "勾选仅保存在本浏览器，便于准备材料，不会上传。", en: "Ticks are stored only in this browser to help prepare documents; nothing is uploaded." },
    clearChecks: { zh: "清除勾选", en: "Clear ticks" },
    printBtn: { zh: "打印 / 保存 PDF", en: "Print / Save PDF" },
    exportTxt: { zh: "导出 .txt", en: "Export .txt" },
    exportMd: { zh: "导出 Markdown", en: "Export Markdown" },
    exportHtml: { zh: "导出 HTML", en: "Export HTML" },
    toc: { zh: "本页目录", en: "On this page" },
    searchPlaceholder: { zh: "搜索签证类别、材料、步骤或 FAQ", en: "Search categories, documents, steps or FAQs" },
    filterAll: { zh: "全部地区", en: "All regions" },
    tagFilterLabel: { zh: "按目的/人群筛选", en: "Filter by purpose or audience" },
    tagAll: { zh: "全部", en: "All" },
    tagVisit: { zh: "旅游访问", en: "Visit" },
    tagStudy: { zh: "留学", en: "Study" },
    tagWork: { zh: "工作", en: "Work" },
    tagFamily: { zh: "家庭团聚", en: "Family" },
    tagSkilled: { zh: "技术移民", en: "Skilled migration" },
    tagDocuments: { zh: "出境证件", en: "Exit documents" },
    noFilterResults: { zh: "没有符合筛选条件的指南。", en: "No guides match the current filters." },
    compareTitle: { zh: "签证指南对比", en: "Compare visa guides" },
    comparePick: { zh: "对比", en: "Compare" },
    compareSelected: { zh: "已选 {n}/3", en: "{n}/3 selected" },
    compareNeedMore: { zh: "再选 1 个即可查看对比", en: "Select one more to compare" },
    compareMax: { zh: "最多对比 3 个指南", en: "Compare up to 3 guides" },
    compareClear: { zh: "清空", en: "Clear" },
    compareCopy: { zh: "复制摘要", en: "Copy summary" },
    comparePrint: { zh: "打印 / 保存 PDF", en: "Print / Save PDF" },
    compareCopied: { zh: "已复制对比摘要。", en: "Comparison copied." },
    compareCopyFailed: { zh: "复制失败，请手动选择文本或使用打印。", en: "Copy failed; select the text manually or print." },
    compareRemove: { zh: "移除", en: "Remove" },
    compareField: { zh: "项目", en: "Field" },
    compareUpdated: { zh: "更新时间", en: "Updated" },
    compareTags: { zh: "适用场景", en: "Tags" },
    comparePlan: { zh: "规划自测", en: "Planning check" },
    comparePlanOpen: { zh: "打开规划自测 →", en: "Open planning check →" },
    compareUniversities: { zh: "QS 大学参考", en: "QS universities" },
    backupExported: { zh: "已导出本地备份。", en: "Local backup exported." },
    backupReady: { zh: "已读取备份。请选择合并或覆盖导入。", en: "Backup loaded. Choose merge or replace." },
    backupInvalid: { zh: "备份文件无效或版本不受支持。", en: "Backup file is invalid or its version is unsupported." },
    backupPreview: {
      zh: "备份包含 {lists} 组材料清单（{items} 项）、{timelines} 个时间线、{my} 个收藏、{profile} 项资料卡、{interview} 条面谈回答（{checked} 项已准备）、{letters} 项文书草稿、{status} 个申请状态。合并会保留现有内容并补充缺失项；覆盖会清除现有清单、时间线、收藏和本地工具资料。",
      en: "Backup contains {lists} checklist group(s) ({items} items), {timelines} timeline(s), {my} saved item(s), {profile} profile field(s), {interview} interview answer(s) ({checked} marked ready), {letters} letter field(s) and {status} application status record(s). Merge keeps existing records and fills missing fields; replace clears existing checklists, timelines, saved items and local tool data.",
    },
    backupMerge: { zh: "合并导入", en: "Merge import" },
    backupReplace: { zh: "覆盖导入", en: "Replace import" },
    backupCancel: { zh: "取消", en: "Cancel" },
    backupMerged: { zh: "已合并导入本地记录。", en: "Local records merged." },
    backupReplaced: { zh: "已覆盖导入本地记录。", en: "Local records replaced." },
    searchResults: { zh: "搜索结果", en: "Search results" },
    noSearchResults: { zh: "没有匹配的指南内容。", en: "No matching guide content." },
    sectionSummary: { zh: "摘要", en: "Summary" },
    timeline: { zh: "办理时间线", en: "Application timeline" },
    timelineDate: { zh: "计划出行/入境日期", en: "Planned travel / entry date" },
    timelineLead: { zh: "提前准备周数", en: "Weeks to prepare in advance" },
    timelineNote: { zh: "按指南步骤和所选提前量倒推的本地排期示例，不是官方审理时间；请按官方最新说明和个人情况调整。", en: "Local example schedule computed backwards from the guide steps and your chosen lead time — not official processing times. Adjust against current official guidance and your situation." },
    timelineSet: { zh: "选择日期后生成倒推时间线。", en: "Pick a date to generate the backwards timeline." },
    timelineWeeks: { zh: "周前", en: "weeks before" },
    timelineIcs: { zh: "导出日历 (.ics)", en: "Export calendar (.ics)" },
    planCta: { zh: "按本地区做留学/移民规划自测 →", en: "Run the study/migration planning check for this region →" },
    region: { zh: "打开该地区地图 →", en: "Open the region map →" },
    loading: { zh: "加载中…", en: "Loading…" },
    error: { zh: "签证指南加载失败，请稍后重试。", en: "Could not load the visa guides. Please try again later." },
    missing: { zh: "暂无内容", en: "No guide content yet." },
  };

  const TAG_KEYS = {
    visit: "tagVisit",
    study: "tagStudy",
    work: "tagWork",
    family: "tagFamily",
    skilled: "tagSkilled",
    documents: "tagDocuments",
  };
  const TAG_ORDER = ["all", ...Object.keys(TAG_KEYS)];

  const langButton = document.getElementById("lang");
  const disclaimerEl = document.getElementById("disclaimer");
  const listEl = document.getElementById("guide-list");
  const guideEl = document.getElementById("guide");
  const searchInput = document.getElementById("guide-search");
  const tagFilterEl = document.getElementById("guide-tag-filter");
  const regionFilter = document.getElementById("guide-region-filter");
  const searchResultsEl = document.getElementById("search-results");
  const compareTrayEl = document.getElementById("compare-tray");
  const compareViewEl = document.getElementById("compare-view");
  const backupExportBtn = document.getElementById("backup-export");
  const backupImportBtn = document.getElementById("backup-import");
  const backupFileInput = document.getElementById("backup-file");
  const backupStatusEl = document.getElementById("backup-status");
  const backupPreviewEl = document.getElementById("backup-preview");
  const state = {
    data: null, universities: null, guideId: null, query: "", filterRegion: "", filterTag: "",
    compareIds: [], compareStatus: "", pendingImport: null, backupStatus: "",
  };

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const L = (key) => (LABEL[key] ? LABEL[key][lang] : key);
  const zh = () => (lang === "zh" ? "zh" : "en");

  function guideTitle(g) {
    return g[`title_${zh()}`] || g.title_zh || g.title_en || g.id;
  }
  function guideSub(g) {
    return g[`subtitle_${zh()}`] || g.subtitle_zh || g.subtitle_en || "";
  }
  function guideTags(g) {
    return Array.isArray(g.tags) ? g.tags.filter((tag) => TAG_KEYS[tag]) : [];
  }
  function tagLabel(tag) {
    return tag === "all" ? L("tagAll") : (TAG_KEYS[tag] ? L(TAG_KEYS[tag]) : tag);
  }
  function matchesFilters(g) {
    if (state.filterRegion && g.id !== state.filterRegion) return false;
    if (state.filterTag && !guideTags(g).includes(state.filterTag)) return false;
    return true;
  }
  function pickText(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.zh || obj.en || "";
  }
  function localField(obj, base, language) {
    if (!obj) return "";
    const code = language || lang;
    return obj[`${base}_${code}`] || obj[`${base}_zh`] || obj[`${base}_en`] || "";
  }
  function readChecks(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(raw) ? raw.filter((n) => Number.isInteger(n)) : [];
    } catch {
      return [];
    }
  }
  function writeChecks(key, list) {
    try {
      if (list.length) localStorage.setItem(key, JSON.stringify(list));
      else localStorage.removeItem(key);
    } catch {
      // localStorage can be unavailable in private modes; ticking still works for this view.
    }
  }

  function readTimeline(gid) {
    try {
      const raw = JSON.parse(localStorage.getItem(`${TIMELINE_PREFIX}${gid}`) || "{}");
      return {
        date: typeof raw.date === "string" ? raw.date : "",
        lead: Number.isFinite(Number(raw.lead)) ? Math.max(1, Math.min(52, Math.round(Number(raw.lead)))) : 12,
      };
    } catch {
      return { date: "", lead: 12 };
    }
  }
  function writeTimeline(gid, value) {
    try {
      localStorage.setItem(`${TIMELINE_PREFIX}${gid}`, JSON.stringify(value));
    } catch {
      // Ignore storage failures; the current view still updates.
    }
  }
  function parseDate(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!m) return null;
    const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  function addDays(date, days) {
    const out = new Date(date.getTime());
    out.setDate(out.getDate() + days);
    return out;
  }
  function formatDate(date) {
    try {
      return new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }
  function computeTimeline(g, dateValue, leadWeeks) {
    const travel = parseDate(dateValue);
    if (!travel) return [];
    const steps = Array.isArray(g.steps) ? g.steps : [];
    if (!steps.length) return [];
    const lead = Math.max(1, Math.min(52, Number(leadWeeks) || 12));
    const spanDays = Math.max(0, Math.round((lead - 1) * 7));
    return steps.map((step, index) => {
      const fraction = steps.length === 1 ? 0 : index / (steps.length - 1);
      const weeksBefore = steps.length === 1 ? lead : Math.round((lead - (lead - 1) * fraction) * 10) / 10;
      const daysBefore = Math.round(lead * 7 - spanDays * fraction);
      return {
        step,
        date: addDays(travel, -daysBefore),
        weeksBefore,
      };
    });
  }

  function applyStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh]")) {
      el.textContent = lang === "zh" ? (el.dataset.zh || "") : (el.dataset.en || "");
    }
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    if (searchInput) {
      searchInput.placeholder = L("searchPlaceholder");
      searchInput.setAttribute("aria-label", L("searchPlaceholder"));
    }
    if (regionFilter) regionFilter.setAttribute("aria-label", lang === "zh" ? "按地区筛选" : "Filter by region");
    if (tagFilterEl) tagFilterEl.setAttribute("aria-label", L("tagFilterLabel"));
    if (state.data) {
      disclaimerEl.textContent = lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en;
    }
  }

  function guideSearchTitles() {
    return state.data ? state.data.guides : [];
  }

  function renderRegionFilter() {
    if (!state.data || !regionFilter) return;
    const keep = state.filterRegion;
    regionFilter.textContent = "";
    const all = document.createElement("option");
    all.value = "";
    all.textContent = L("filterAll");
    regionFilter.append(all);
    for (const g of guideSearchTitles()) {
      const opt = document.createElement("option");
      opt.value = g.id;
      opt.textContent = guideTitle(g);
      regionFilter.append(opt);
    }
    regionFilter.value = state.data.guides.some((g) => g.id === keep) ? keep : "";
    state.filterRegion = regionFilter.value;
  }

  function renderTagFilter() {
    if (!tagFilterEl) return;
    tagFilterEl.textContent = "";
    for (const tag of TAG_ORDER) {
      const value = tag === "all" ? "" : tag;
      const button = node("button", "tag-chip", tagLabel(tag));
      button.type = "button";
      button.dataset.tag = tag;
      button.setAttribute("aria-pressed", state.filterTag === value ? "true" : "false");
      button.classList.toggle("active", state.filterTag === value);
      button.addEventListener("click", () => {
        state.filterTag = value;
        renderTagFilter();
        renderList();
        renderSearch();
        syncFilterUrl();
      });
      tagFilterEl.append(button);
    }
  }

  function compareSelectedGuides() {
    if (!state.data) return [];
    return state.compareIds.map((id) => state.data.guides.find((g) => g.id === id)).filter(Boolean);
  }

  function comparePickNode(g) {
    const label = node("label", "compare-pick");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = state.compareIds.includes(g.id);
    cb.disabled = state.compareIds.length >= 3 && !cb.checked;
    cb.setAttribute("aria-label", `${L("comparePick")} ${guideTitle(g)}`);
    if (cb.disabled) label.title = L("compareMax");
    cb.addEventListener("change", () => toggleCompare(g.id, cb.checked));
    label.append(cb, node("span", "cp-text", L("comparePick")));
    return label;
  }

  function syncCompareUrl() {
    const url = new URL(location.href);
    if (state.compareIds.length) url.searchParams.set("compare", state.compareIds.join(","));
    else url.searchParams.delete("compare");
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
  }

  function toggleCompare(id, checked) {
    if (checked) {
      if (!state.compareIds.includes(id) && state.compareIds.length < 3) {
        state.compareIds = [...state.compareIds, id];
      }
    } else {
      state.compareIds = state.compareIds.filter((item) => item !== id);
    }
    state.compareStatus = "";
    syncCompareUrl();
    renderList();
    renderSearch();
    renderCompareTray();
    renderCompare();
  }

  function renderCompareTray() {
    if (!compareTrayEl) return;
    const selected = compareSelectedGuides();
    if (!selected.length) {
      compareTrayEl.hidden = true;
      compareTrayEl.textContent = "";
      return;
    }
    compareTrayEl.hidden = false;
    compareTrayEl.textContent = "";
    const sep = lang === "zh" ? "、" : ", ";
    compareTrayEl.append(node(
      "span",
      "compare-tray-text",
      `${L("compareSelected").replace("{n}", selected.length)} · ${selected.map(guideTitle).join(sep)}`,
    ));
    const actions = node("span", "compare-tray-actions");
    const clear = node("button", "link-btn", L("compareClear"));
    clear.type = "button";
    clear.addEventListener("click", () => {
      state.compareIds = [];
      state.compareStatus = "";
      syncCompareUrl();
      renderList();
      renderSearch();
      renderCompareTray();
      renderCompare();
    });
    actions.append(clear);
    compareTrayEl.append(actions);
    if (state.compareIds.length >= 3) {
      compareTrayEl.append(node("span", "compare-tray-note", L("compareMax")));
    } else if (state.compareIds.length === 1) {
      compareTrayEl.append(node("span", "compare-tray-note", L("compareNeedMore")));
    }
    if (state.compareStatus) {
      compareTrayEl.append(node("span", "compare-tray-note", state.compareStatus));
    }
  }

  function comparePlanRegion(g) {
    return g.plan_region === null ? null : (g.plan_region || g.id);
  }

  function comparePlanHref(g) {
    const region = comparePlanRegion(g);
    if (!region) return "";
    return `plan.html?region=${encodeURIComponent(region)}${lang === "en" ? "&lang=en" : ""}`;
  }

  function compareUniversitiesFor(g) {
    if (g.show_universities === false) return [];
    return guideUniversities(g);
  }

  function compareUniversitiesText(g) {
    const unis = compareUniversitiesFor(g);
    if (!unis.length) return "—";
    const sep = lang === "zh" ? "、" : ", ";
    const names = unis.slice(0, 3).map((u) => u.name).join(sep);
    return `${unis.length} · ${names}${unis.length > 3 ? "…" : ""}`;
  }

  function compareTextLines(g) {
    const join = (values) => values.filter(Boolean).join("; ") || "—";
    return [
      { label: L("sectionSummary"), value: g[`summary_${zh()}`] || g.summary_zh || "—" },
      { label: L("compareTags"), value: guideTags(g).map(tagLabel).join(" / ") || "—" },
      { label: L("compareUpdated"), value: g[`updated_${zh()}`] || g.updated_zh || "—" },
      { label: L("official"), value: (g.official_links || []).map((link) => `${link[`label_${zh()}`] || link.label_zh || link.url}: ${link.url}`).join("\n") || "—" },
      { label: L("types"), value: join((g.types || []).map((item) => item[`name_${zh()}`] || item.name_zh || "")) },
      { label: L("steps"), value: join((g.steps || []).map((step) => step[`title_${zh()}`] || step.title_zh || "")) },
      { label: L("documents"), value: join((g.documents || []).map((doc) => doc[`name_${zh()}`] || doc.name_zh || "")) },
      { label: L("fees"), value: pickText(g.fees) || "—" },
      { label: L("timing"), value: pickText(g.timing) || "—" },
      { label: L("comparePlan"), value: comparePlanRegion(g) ? comparePlanHref(g) : "—" },
      { label: L("compareUniversities"), value: compareUniversitiesText(g) },
    ];
  }

  function buildCompareText(guidesList) {
    const lines = [`# ${L("compareTitle")}`, ""];
    for (const g of guidesList) {
      lines.push(`## ${guideTitle(g)}`, guideSub(g), "");
      for (const row of compareTextLines(g)) lines.push(`- **${row.label}**: ${row.value}`);
      lines.push("");
    }
    const disclaimer = state.data ? (lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en) : "";
    if (disclaimer) lines.push("---", "", disclaimer);
    return lines.join("\n") + "\n";
  }

  function fallbackCopy(text) {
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

  function copyCompareSummary() {
    const selected = compareSelectedGuides();
    if (selected.length < 2) return;
    const text = buildCompareText(selected);
    const done = () => {
      state.compareStatus = L("compareCopied");
      renderCompareTray();
      renderCompare();
    };
    const fail = () => {
      state.compareStatus = L("compareCopyFailed");
      renderCompareTray();
      renderCompare();
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        if (fallbackCopy(text)) done();
        else fail();
      });
    } else if (fallbackCopy(text)) done();
    else fail();
  }

  function renderCompare() {
    const selected = compareSelectedGuides();
    const show = selected.length >= 2;
    if (document.body) document.body.classList.toggle("compare-open", show);
    if (!compareViewEl) return;
    compareViewEl.hidden = !show;
    compareViewEl.textContent = "";
    if (!show) return;

    const head = node("div", "compare-head");
    const titles = node("div");
    titles.append(node("p", "eyebrow", L("compareTitle")), node("h2", "", L("compareTitle")));
    const actions = node("div", "compare-actions");
    const copy = node("button", "link-btn", L("compareCopy"));
    copy.type = "button";
    copy.addEventListener("click", copyCompareSummary);
    const print = node("button", "link-btn", L("comparePrint"));
    print.type = "button";
    print.addEventListener("click", () => window.print());
    actions.append(copy, print);
    head.append(titles, actions);
    compareViewEl.append(head);
    if (state.compareStatus) compareViewEl.append(node("p", "compare-status", state.compareStatus));

    const wrap = node("div", "compare-table-wrap");
    const table = node("table", "compare-table");
    const thead = document.createElement("thead");
    const htr = document.createElement("tr");
    htr.append(node("th", "compare-field", L("compareField")));
    for (const g of selected) {
      const th = document.createElement("th");
      th.scope = "col";
      th.append(node("span", "compare-guide-title", guideTitle(g)), node("span", "compare-guide-sub", guideSub(g)));
      const remove = node("button", "link-btn compare-remove", L("compareRemove"));
      remove.type = "button";
      remove.addEventListener("click", () => toggleCompare(g.id, false));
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
      for (const g of selected) {
        const td = document.createElement("td");
        renderCell(td, g);
        tr.append(td);
      }
      tbody.append(tr);
    };

    addRow(L("sectionSummary"), (td, g) => {
      td.textContent = g[`summary_${zh()}`] || g.summary_zh || "—";
    });
    addRow(L("compareTags"), (td, g) => {
      const tags = guideTags(g);
      if (!tags.length) {
        td.textContent = "—";
        return;
      }
      const row = node("div", "compare-tags");
      for (const tag of tags) row.append(node("span", "tag-pill", tagLabel(tag)));
      td.append(row);
    });
    addRow(L("compareUpdated"), (td, g) => {
      td.textContent = g[`updated_${zh()}`] || g.updated_zh || "—";
    });
    addRow(L("official"), (td, g) => {
      const list = node("div", "compare-links");
      for (const link of g.official_links || []) {
        const a = node("a", "compare-link", link[`label_${zh()}`] || link.label_zh || link.url);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        list.append(a);
      }
      if (list.childNodes.length) td.append(list);
      else td.textContent = "—";
    });
    addRow(L("types"), (td, g) => {
      const list = node("ul", "compare-list");
      for (const item of g.types || []) list.append(node("li", "", item[`name_${zh()}`] || item.name_zh || ""));
      if (list.childNodes.length) td.append(list);
      else td.textContent = "—";
    });
    addRow(L("steps"), (td, g) => {
      const list = node("ol", "compare-list compare-steps");
      for (const step of g.steps || []) list.append(node("li", "", step[`title_${zh()}`] || step.title_zh || ""));
      if (list.childNodes.length) td.append(list);
      else td.textContent = "—";
    });
    addRow(L("documents"), (td, g) => {
      const list = node("ul", "compare-list");
      for (const doc of g.documents || []) list.append(node("li", "", doc[`name_${zh()}`] || doc.name_zh || ""));
      if (list.childNodes.length) td.append(list);
      else td.textContent = "—";
    });
    addRow(L("fees"), (td, g) => {
      td.textContent = pickText(g.fees) || "—";
    });
    addRow(L("timing"), (td, g) => {
      td.textContent = pickText(g.timing) || "—";
    });
    addRow(L("comparePlan"), (td, g) => {
      if (!comparePlanRegion(g)) {
        td.textContent = "—";
        return;
      }
      const a = node("a", "compare-link", L("comparePlanOpen"));
      a.href = comparePlanHref(g);
      td.append(a);
    });
    addRow(L("compareUniversities"), (td, g) => {
      td.textContent = compareUniversitiesText(g);
    });
    table.append(tbody);
    wrap.append(table);
    compareViewEl.append(wrap);
  }

  function setBackupStatus(text) {
    state.backupStatus = text;
    if (backupStatusEl) backupStatusEl.textContent = text;
  }

  function backupFilename() {
    const today = new Date().toISOString().slice(0, 10);
    return `twifa-local-backup-${today}.json`;
  }

  function exportBackup() {
    if (!window.TWIFABackup) {
      setBackupStatus(L("backupInvalid"));
      return;
    }
    const data = window.TWIFABackup.collect();
    downloadFile(backupFilename(), JSON.stringify(data, null, 2) + "\n", "application/json;charset=utf-8");
    setBackupStatus(L("backupExported"));
  }

  function renderBackupPreview() {
    if (!backupPreviewEl) return;
    backupPreviewEl.textContent = "";
    if (!state.pendingImport || !window.TWIFABackup) {
      backupPreviewEl.hidden = true;
      return;
    }
    backupPreviewEl.hidden = false;
    const s = window.TWIFABackup.summary(state.pendingImport);
    const message = L("backupPreview")
      .replace("{lists}", s.checklistGuides)
      .replace("{items}", s.checklistItems)
      .replace("{timelines}", s.timelines)
      .replace("{my}", s.my)
      .replace("{profile}", s.profileFields)
      .replace("{interview}", s.interviewAnswers)
      .replace("{checked}", s.interviewChecked)
      .replace("{letters}", s.lettersFields)
      .replace("{status}", s.statusRecords);
    backupPreviewEl.append(node("p", "backup-preview-text", message));
    const actions = node("div", "backup-actions");
    const merge = node("button", "link-btn", L("backupMerge"));
    merge.type = "button";
    merge.addEventListener("click", () => applyPendingImport("merge"));
    const replace = node("button", "link-btn", L("backupReplace"));
    replace.type = "button";
    replace.addEventListener("click", () => applyPendingImport("replace"));
    const cancel = node("button", "link-btn", L("backupCancel"));
    cancel.type = "button";
    cancel.addEventListener("click", () => {
      state.pendingImport = null;
      renderBackupPreview();
      setBackupStatus("");
    });
    actions.append(merge, replace, cancel);
    backupPreviewEl.append(actions);
  }

  function applyPendingImport(mode) {
    if (!state.pendingImport || !window.TWIFABackup) return;
    try {
      const backup = state.pendingImport;
      window.TWIFABackup.apply(backup, mode);
      state.pendingImport = null;
      const statusKey = mode === "merge" ? "backupMerged" : "backupReplaced";
      if (backup.lang && backup.lang !== lang) setLang(backup.lang);
      renderBackupPreview();
      setBackupStatus(L(statusKey));
      renderGuide();
    } catch {
      state.pendingImport = null;
      renderBackupPreview();
      setBackupStatus(L("backupInvalid"));
    }
  }

  async function handleBackupFile(file) {
    if (!file || !window.TWIFABackup) return;
    try {
      const text = await file.text();
      state.pendingImport = window.TWIFABackup.parse(text);
      renderBackupPreview();
      setBackupStatus(L("backupReady"));
    } catch {
      state.pendingImport = null;
      renderBackupPreview();
      setBackupStatus(L("backupInvalid"));
    }
  }

  function renderList() {
    listEl.textContent = "";
    const query = state.query.trim();
    const guides = state.data.guides.filter(matchesFilters);
    listEl.hidden = Boolean(query);
    if (!guides.length) {
      listEl.append(node("p", "empty-search", L("noFilterResults")));
      return;
    }
    for (const g of guides) {
      const row = node("div", "guide-row");
      const button = node("button", "guide-btn");
      button.type = "button";
      button.setAttribute("role", "listitem");
      button.dataset.guide = g.id;
      button.setAttribute("aria-current", g.id === state.guideId ? "true" : "false");
      const tags = guideTags(g);
      button.append(
        node("span", "gb-title", guideTitle(g)),
        node("span", "gb-sub", guideSub(g)),
      );
      if (tags.length) {
        button.append(node("span", "gb-tags", tags.map(tagLabel).join(" · ")));
      }
      button.addEventListener("click", () => selectGuide(g.id));
      row.append(button, comparePickNode(g));
      listEl.append(row);
    }
  }

  function searchHits(g, q) {
    const alt = lang === "zh" ? "en" : "zh";
    const out = [];
    const add = (label, current, other) => {
      const cur = String(current || "");
      const altText = String(other || "");
      if (cur.toLowerCase().includes(q)) out.push({ label, text: cur });
      else if (altText.toLowerCase().includes(q)) out.push({ label, text: altText });
    };
    add(L("sectionSummary"), g[`summary_${lang}`], g[`summary_${alt}`]);
    if (g.deep_service) {
      const deep = g.deep_service;
      add(L("deepService"), localField(deep, "title", lang), localField(deep, "title", alt));
      add(L("deepService"), localField(deep, "intro", lang), localField(deep, "intro", alt));
      for (const sec of deep.sections || []) {
        add(L("deepService"), localField(sec, "title", lang), localField(sec, "title", alt));
        for (const item of sec.items || []) add(L("deepService"), item[lang], item[alt]);
      }
      for (const reminder of deep.reminders || []) add(L("deepService"), reminder[lang], reminder[alt]);
    }
    if (g.appointment) {
      add(L("appointment"), g.appointment[`districts_${lang}`], g.appointment[`districts_${alt}`]);
      add(L("appointment"), g.appointment[`booking_${lang}`], g.appointment[`booking_${alt}`]);
      add(L("appointment"), g.appointment[`notes_${lang}`], g.appointment[`notes_${alt}`]);
    }
    if (g.china_offices) {
      add(L("chinaOffices"), g.china_offices[`note_${lang}`], g.china_offices[`note_${alt}`]);
      for (const office of g.china_offices.offices || []) {
        add(L("chinaOffices"), office[`name_${lang}`], office[`name_${alt}`]);
        add(L("chinaOffices"), office[`address_${lang}`], office[`address_${alt}`]);
      }
    }
    for (const item of g.eligibility || []) add(L("eligibility"), item[lang], item[alt]);
    if (g.invitation_letters) {
      const inv = g.invitation_letters;
      add(L("invitationLetters"), localField(inv, "intro", lang), localField(inv, "intro", alt));
      for (const group of inv.groups || []) {
        add(L("invitationLetters"), localField(group, "title", lang), localField(group, "title", alt));
        for (const item of group.items || []) {
          add(L("invitationLetters"), localField(item, "name", lang), localField(item, "name", alt));
          add(L("invitationLetters"), localField(item, "status", lang), localField(item, "status", alt));
          add(L("invitationLetters"), localField(item, "apply", lang), localField(item, "apply", alt));
          add(L("invitationLetters"), localField(item, "lead", lang), localField(item, "lead", alt));
          add(L("invitationLetters"), localField(item, "note", lang), localField(item, "note", alt));
          if (item.url) add(L("invitationSite"), item.url, item.url);
        }
      }
      for (const reminder of inv.reminders || []) add(L("invitationLetters"), reminder[lang], reminder[alt]);
    }
    if (g.administrative_processing) {
      const ap = g.administrative_processing;
      add(L("adminProcessing"), localField(ap, "title", lang), localField(ap, "title", alt));
      add(L("adminProcessing"), localField(ap, "summary", lang), localField(ap, "summary", alt));
      for (const sec of ap.sections || []) {
        add(L("adminProcessing"), localField(sec, "title", lang), localField(sec, "title", alt));
        for (const item of sec.items || []) add(L("adminProcessing"), item[lang], item[alt]);
      }
      if (ap.sample_answers) {
        add(L("adminProcessing"), localField(ap.sample_answers, "title", lang), localField(ap.sample_answers, "title", alt));
        for (const item of ap.sample_answers.items || []) add(L("adminProcessing"), item[lang], item[alt]);
      }
    }
    if (g.b1b2_purposes) {
      const purposes = g.b1b2_purposes;
      add(L("b1b2Purposes"), localField(purposes, "title", lang), localField(purposes, "title", alt));
      add(L("b1b2Purposes"), localField(purposes, "intro", lang), localField(purposes, "intro", alt));
      for (const group of purposes.groups || []) {
        add(L("b1b2Purposes"), localField(group, "title", lang), localField(group, "title", alt));
        for (const item of group.items || []) add(L("b1b2Purposes"), item[lang], item[alt]);
      }
      for (const reminder of purposes.reminders || []) add(L("b1b2Purposes"), reminder[lang], reminder[alt]);
    }
    if (g.student_leave_letter) {
      const letter = g.student_leave_letter;
      add(L("studentLeaveLetter"), localField(letter, "title", lang), localField(letter, "title", alt));
      add(L("studentLeaveLetter"), localField(letter, "intro", lang), localField(letter, "intro", alt));
      for (const tip of letter.tips || []) add(L("studentLeaveLetter"), tip[lang], tip[alt]);
    }
    for (const item of g.types || []) {
      add(L("types"), item[`name_${lang}`], item[`name_${alt}`]);
      add(L("types"), item[`desc_${lang}`], item[`desc_${alt}`]);
    }
    for (const step of g.steps || []) {
      add(L("steps"), step[`title_${lang}`], step[`title_${alt}`]);
      add(L("steps"), step[`detail_${lang}`], step[`detail_${alt}`]);
    }
    for (const doc of g.documents || []) {
      add(L("documents"), doc[`name_${lang}`], doc[`name_${alt}`]);
      add(L("documents"), doc[`detail_${lang}`], doc[`detail_${alt}`]);
    }
    if (g.fees) add(L("fees"), g.fees[lang], g.fees[alt]);
    if (g.timing) add(L("timing"), g.timing[lang], g.timing[alt]);
    for (const item of g.after_arrival || []) add(L("afterArrival"), item[lang], item[alt]);
    for (const item of g.faq || []) {
      add(L("faq"), item[`q_${lang}`], item[`q_${alt}`]);
      add(L("faq"), item[`a_${lang}`], item[`a_${alt}`]);
    }
    for (const note of g.notes || []) add(L("notes"), note[lang], note[alt]);
    for (const link of g.official_links || []) add(L("official"), link[`label_${lang}`], link[`label_${alt}`]);
    for (const link of g.extended_links || []) add(L("extended"), link[`label_${lang}`], link[`label_${alt}`]);
    for (const portal of g.country_portals || []) {
      add(L("portals"), portal[`name_${lang}`], portal[`name_${alt}`]);
      add(L("portals"), portal[`notes_${lang}`], portal[`notes_${alt}`]);
      for (const link of portal.links || []) add(L("portals"), link[`label_${lang}`], link[`label_${alt}`]);
    }
    return out;
  }

  function appendHighlighted(parent, text, q) {
    const lower = text.toLowerCase();
    let start = 0;
    while (start < text.length) {
      const idx = lower.indexOf(q, start);
      if (idx < 0) {
        parent.append(document.createTextNode(text.slice(start)));
        return;
      }
      if (idx > start) parent.append(document.createTextNode(text.slice(start, idx)));
      const mark = document.createElement("mark");
      mark.textContent = text.slice(idx, idx + q.length);
      parent.append(mark);
      start = idx + q.length;
    }
  }

  function syncSearchUrl() {
    const url = new URL(location.href);
    const q = state.query.trim();
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
  }

  function syncFilterUrl() {
    const url = new URL(location.href);
    if (state.filterTag) url.searchParams.set("tag", state.filterTag);
    else url.searchParams.delete("tag");
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
  }

  function renderSearch() {
    if (!searchResultsEl) return;
    const q = state.query.trim().toLowerCase();
    if (!q) {
      searchResultsEl.hidden = true;
      searchResultsEl.textContent = "";
      return;
    }
    searchResultsEl.hidden = false;
    searchResultsEl.textContent = "";
    searchResultsEl.append(node("p", "search-hd", L("searchResults")));
    const matches = [];
    for (const g of state.data.guides) {
      if (!matchesFilters(g)) continue;
      const hits = searchHits(g, q);
      if (hits.length) matches.push({ g, hits });
    }
    if (!matches.length) {
      searchResultsEl.append(node("p", "empty-search", L("noSearchResults")));
      return;
    }
    for (const { g, hits } of matches) {
      const row = node("div", "search-result-row");
      const item = node("button", "search-result");
      item.type = "button";
      item.append(node("span", "sr-guide", guideTitle(g)));
      for (const hit of hits.slice(0, 3)) {
        const line = node("span", "sr-hit");
        if (hit.label) line.append(node("b", "", `${hit.label}: `));
        appendHighlighted(line, hit.text, q);
        item.append(line);
      }
      item.addEventListener("click", () => {
        state.query = "";
        if (searchInput) searchInput.value = "";
        state.guideId = g.id;
        renderList();
        renderSearch();
        renderGuide();
        updateUrl();
        syncSearchUrl();
      });
      row.append(item, comparePickNode(g));
      searchResultsEl.append(row);
    }
  }

  function guideUniversities(g) {
    const list = state.universities && Array.isArray(state.universities.universities)
      ? state.universities.universities
      : [];
    if (!list.length) return [];
    if (g.university_country) return list.filter((u) => u.country === g.university_country);
    return list.filter((u) => u.region_id === g.id);
  }

  function renderUniversities(g) {
    if (g.show_universities === false) return;
    guideEl.append(node("h3", "", L("universities")));
    const unis = guideUniversities(g);
    if (!unis.length) {
      guideEl.append(node("p", "muted", L("universitiesEmpty")));
      return;
    }
    const wrap = node("div", "uni-table-wrap");
    const table = node("table", "uni-table");
    const head = document.createElement("tr");
    for (const key of ["rank", "university", "city", "country"]) {
      head.append(node("th", "", {
        rank: lang === "zh" ? "排名" : "Rank",
        university: lang === "zh" ? "大学" : "University",
        city: lang === "zh" ? "城市" : "City",
        country: lang === "zh" ? "国家/地区" : "Country/region",
      }[key]));
    }
    table.append(head);
    for (const u of unis) {
      const tr = document.createElement("tr");
      const rank = node("td", "num", u.rank_display || String(u.rank));
      const nameTd = document.createElement("td");
      const a = node("a", "", u.name);
      a.href = u.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      nameTd.append(a);
      tr.append(rank, nameTd, node("td", "", u.city || ""), node("td", "", lang === "zh" ? (u.country_zh || u.country || "") : (u.country || "")));
      table.append(tr);
    }
    wrap.append(table);
    guideEl.append(wrap);
    const src = state.universities || {};
    const note = node("p", "uni-source");
    note.append(node("span", "", `${L("universitiesSource")} · ${L("retrieved")} ${src.retrieved || ""} · `));
    if (src.homepage) {
      const link = node("a", "", lang === "zh" ? "QS 官方排名" : "Official QS rankings");
      link.href = src.homepage;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      note.append(link);
    }
    guideEl.append(note);
  }

  function renderAppointment(g) {
    const appt = g.appointment;
    if (!appt) return;
    guideEl.append(node("h3", "", L("appointment")));
    const grid = node("div", "info-grid appointment-grid");
    const addCard = (title, value) => {
      if (!value) return;
      const card = node("div", "info-card");
      card.append(node("b", "", title), node("p", "", value));
      grid.append(card);
    };
    addCard(L("appointmentDistricts"), lang === "zh" ? appt.districts_zh : appt.districts_en);
    addCard(L("appointmentBooking"), lang === "zh" ? appt.booking_zh : appt.booking_en);
    guideEl.append(grid);
    const note = lang === "zh" ? appt.notes_zh : appt.notes_en;
    if (note) guideEl.append(node("p", "appointment-note", `${L("appointmentNote")}: ${note}`));
    if (Array.isArray(g.official_links) && g.official_links.length) {
      const links = node("div", "official-links appointment-links");
      for (const link of g.official_links) {
        const a = node("a", "official-link", link[`label_${zh()}`] || link.label_zh || link.url);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        links.append(a);
      }
      guideEl.append(links);
    }
  }

  function chinaOfficeReportUrl(g) {
    const title = encodeURIComponent(`Visa office address feedback: ${guideTitle(g)}`);
    const body = encodeURIComponent(`Guide: ${g.id}\nPlease describe the incorrect or outdated office address and include the official source if possible:`);
    return `https://github.com/X-Singularity/TheWorldIsFlatAgain/issues/new?title=${title}&body=${body}`;
  }

  function renderChinaOffices(g) {
    const data = g.china_offices;
    const offices = data && Array.isArray(data.offices) ? data.offices : [];
    if (!offices.length) return;
    guideEl.append(node("h3", "", L("chinaOffices")));
    const note = data[`note_${lang}`] || data[`note_${zh()}`];
    if (note) guideEl.append(node("p", "appointment-note", note));
    if (data.verified) {
      guideEl.append(node("p", "appointment-note", `${L("chinaOfficesVerified")}: ${data.verified}`));
    }
    const grid = node("div", "china-office-grid");
    for (const office of offices) {
      const card = node("div", "china-office-card");
      const head = node("div", "china-office-head");
      const city = office[`city_${lang}`] || office[`city_${zh()}`];
      if (city) head.append(node("span", "china-office-city", city));
      const type = office[`type_${lang}`] || office[`type_${zh()}`];
      if (type) head.append(node("span", "china-office-type", type));
      card.append(head);
      const name = office[`name_${lang}`] || office[`name_${zh()}`];
      if (name) card.append(node("strong", "china-office-name", name));
      const address = office[`address_${lang}`] || office[`address_${zh()}`];
      if (address) card.append(node("p", "china-office-address", `${L("chinaOfficeAddress")}: ${address}`));
      if (office.url) {
        const a = node("a", "china-office-source", `${L("officialSource")} ↗`);
        a.href = office.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        card.append(a);
      }
      grid.append(card);
    }
    guideEl.append(grid);
    const report = node("a", "china-office-report", `${L("chinaOfficesReport")} ↗`);
    report.href = chinaOfficeReportUrl(g);
    report.target = "_blank";
    report.rel = "noopener noreferrer";
    guideEl.append(report);
  }

  function renderPortals(g) {
    if (!Array.isArray(g.country_portals) || !g.country_portals.length) return;
    guideEl.append(node("h3", "", L("portals")));
    guideEl.append(node("p", "form-note-inline", L("portalsNote")));
    const grid = node("div", "portal-grid");
    for (const portal of g.country_portals) {
      const card = node("section", "portal-card");
      card.append(node("h4", "", lang === "zh" ? (portal.name_zh || portal.name_en) : (portal.name_en || portal.name_zh)));
      const links = node("div", "portal-links");
      for (const link of portal.links || []) {
        const a = node("a", "official-link portal-link", link[`label_${zh()}`] || link.label_zh || link.url);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        links.append(a);
      }
      card.append(links);
      card.append(node("p", "portal-notes", lang === "zh" ? (portal.notes_zh || portal.notes_en || "") : (portal.notes_en || portal.notes_zh || "")));
      grid.append(card);
    }
    guideEl.append(grid);
  }

  function localIsoDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function renderTimeline(g) {
    if (!Array.isArray(g.steps) || !g.steps.length) return;
    guideEl.append(node("h3", "", L("timeline")));
    const panel = node("div", "timeline-panel");
    const controls = node("div", "timeline-controls");
    const saved = readTimeline(g.id);

    const dateField = node("label", "timeline-field");
    dateField.append(node("span", "", L("timelineDate")));
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.value = saved.date;
    dateField.append(dateInput);

    const leadField = node("label", "timeline-field");
    leadField.append(node("span", "", L("timelineLead")));
    const leadInput = document.createElement("input");
    leadInput.type = "number";
    leadInput.min = "1";
    leadInput.max = "52";
    leadInput.step = "1";
    leadInput.value = String(saved.lead);
    leadField.append(leadInput);
    controls.append(dateField, leadField);

    const hint = node("p", "timeline-hint", L("timelineSet"));
    const list = node("ol", "timeline-list");
    const note = node("p", "timeline-note", L("timelineNote"));
    const actions = node("div", "timeline-actions");
    const icsBtn = node("button", "link-btn timeline-ics-btn", L("timelineIcs"));
    icsBtn.type = "button";
    icsBtn.disabled = true;
    actions.append(icsBtn);
    panel.append(controls, hint, list, actions, note);
    let latest = { rows: [], date: "", lead: 12 };

    icsBtn.addEventListener("click", () => {
      if (!window.TWIFATimelineIcs || !latest.rows.length) return;
      const source = (g.official_links || [])[0];
      const official = source && source.url ? source.url : "";
      const events = latest.rows.map((row, index) => {
        const dateStr = localIsoDate(row.date);
        const stepTitle = row.step[`title_${zh()}`] || row.step.title_zh || "";
        const stepDetail = row.step[`detail_${zh()}`] || row.step.detail_zh || "";
        const description = [
          stepDetail,
          `${L("timelineDate")}: ${latest.date}`,
          `${L("timelineLead")}: ${latest.lead}`,
          official,
          L("timelineNote"),
        ].filter(Boolean).join("\n");
        return {
          uid: `visa-${g.id}-${dateStr.replace(/-/g, "")}-${index}@theworldisflatagain`,
          date: dateStr,
          summary: `${guideTitle(g)} · ${stepTitle}`,
          description,
        };
      });
      const ics = window.TWIFATimelineIcs.build({ name: `${guideTitle(g)} — ${L("timeline")}`, events });
      if (!ics) return;
      downloadFile(window.TWIFATimelineIcs.filename(g.id, latest.date, lang), ics, "text/calendar;charset=utf-8");
    });

    const update = () => {
      const lead = Math.max(1, Math.min(52, Number(leadInput.value) || 12));
      const value = { date: dateInput.value, lead };
      writeTimeline(g.id, value);
      const rows = computeTimeline(g, value.date, lead);
      latest = { rows, date: value.date, lead };
      icsBtn.disabled = !rows.length;
      list.textContent = "";
      if (!rows.length) {
        list.hidden = true;
        hint.hidden = false;
        hint.textContent = L("timelineSet");
        return;
      }
      list.hidden = false;
      hint.hidden = true;
      for (const row of rows) {
        const li = document.createElement("li");
        const head = node("div", "timeline-head");
        const time = document.createElement("time");
        time.dateTime = localIsoDate(row.date);
        time.textContent = formatDate(row.date);
        head.append(time, node("span", "timeline-week", `${row.weeksBefore} ${L("timelineWeeks")}`));
        li.append(
          head,
          node("strong", "", row.step[`title_${zh()}`] || row.step.title_zh || ""),
          node("span", "", row.step[`detail_${zh()}`] || row.step.detail_zh || ""),
        );
        list.append(li);
      }
    };
    dateInput.addEventListener("change", update);
    dateInput.addEventListener("input", update);
    leadInput.addEventListener("input", update);
    leadInput.addEventListener("change", update);
    guideEl.append(panel);
    update();
  }

  function buildChecklistText(g) {
    const checked = new Set(readChecks(`${CHECK_PREFIX}${g.id}`));
    const lines = [
      guideTitle(g),
      guideSub(g),
      g[`updated_${zh()}`] || g.updated_zh || "",
      "",
      `== ${L("documents")} ==`,
    ];
    (g.documents || []).forEach((doc, index) => {
      const name = doc[`name_${zh()}`] || doc.name_zh || "";
      const detail = doc[`detail_${zh()}`] || doc.detail_zh || "";
      lines.push(`${checked.has(index) ? "[x]" : "[ ]"} ${name}${detail ? ` — ${detail}` : ""}`);
    });
    const tl = readTimeline(g.id);
    const rows = computeTimeline(g, tl.date, tl.lead);
    if (rows.length) {
      lines.push(
        "",
        `== ${L("timeline")} ==`,
        `${L("timelineDate")}: ${formatDate(parseDate(tl.date))} · ${L("timelineLead")}: ${tl.lead}`,
      );
      for (const row of rows) {
        lines.push(`${formatDate(row.date)} — ${row.step[`title_${zh()}`] || row.step.title_zh || ""}`);
      }
    }
    if (g.china_offices && Array.isArray(g.china_offices.offices) && g.china_offices.offices.length) {
      lines.push("", `== ${L("chinaOffices")} ==`);
      const note = g.china_offices[`note_${lang}`] || g.china_offices.note_zh;
      if (note) lines.push(note);
      for (const office of g.china_offices.offices) {
        const city = office[`city_${lang}`] || office.city_zh || "";
        const name = office[`name_${lang}`] || office.name_zh || "";
        const address = office[`address_${lang}`] || office.address_zh || "";
        lines.push(`- ${[city, name].filter(Boolean).join(" · ")}${address ? ` — ${address}` : ""}${office.url ? ` (${office.url})` : ""}`);
      }
    }
    if (Array.isArray(g.official_links) && g.official_links.length) {
      lines.push("", `== ${L("official")} ==`);
      for (const link of g.official_links) {
        lines.push(`${link[`label_${zh()}`] || link.label_zh || link.url}: ${link.url}`);
      }
    }
    const disclaimer = state.data ? (lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en) : "";
    if (disclaimer) lines.push("", disclaimer);
    return lines.join("\n");
  }

  function downloadFile(filename, text, mime) {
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

  function downloadText(g) {
    downloadFile(`visa-checklist-${g.id}-${lang}.txt`, buildChecklistText(g), "text/plain;charset=utf-8");
  }

  function downloadMarkdown(g) {
    downloadFile(`visa-checklist-${g.id}-${lang}.md`, buildChecklistMarkdown(g), "text/markdown;charset=utf-8");
  }

  function downloadHtml(g) {
    downloadFile(`visa-checklist-${g.id}-${lang}.html`, buildChecklistHtml(g), "text/html;charset=utf-8");
  }

  function buildChecklistMarkdown(g) {
    const checked = new Set(readChecks(`${CHECK_PREFIX}${g.id}`));
    const lines = [
      `# ${guideTitle(g)}`,
      "",
      `*${guideSub(g)}*`,
      "",
      g[`updated_${zh()}`] || g.updated_zh || "",
      "",
      `## ${L("documents")}`,
      "",
    ];
    (g.documents || []).forEach((doc, index) => {
      const name = doc[`name_${zh()}`] || doc.name_zh || "";
      const detail = doc[`detail_${zh()}`] || doc.detail_zh || "";
      lines.push(`- [${checked.has(index) ? "x" : " "}] **${name}**${detail ? ` — ${detail}` : ""}`);
    });
    const tl = readTimeline(g.id);
    const rows = computeTimeline(g, tl.date, tl.lead);
    if (rows.length) {
      lines.push(
        "",
        `## ${L("timeline")}`,
        "",
        `- ${L("timelineDate")}: ${formatDate(parseDate(tl.date))}`,
        `- ${L("timelineLead")}: ${tl.lead}`,
        "",
        `| ${lang === "zh" ? "日期" : "Date"} | ${lang === "zh" ? "步骤" : "Step"} | ${lang === "zh" ? "提前" : "Lead"} |`,
        "|---|---|---|",
      );
      for (const row of rows) {
        const title = row.step[`title_${zh()}`] || row.step.title_zh || "";
        lines.push(`| ${formatDate(row.date)} | ${title} | ${row.weeksBefore} ${L("timelineWeeks")} |`);
      }
    }
    if (g.china_offices && Array.isArray(g.china_offices.offices) && g.china_offices.offices.length) {
      lines.push("", `## ${L("chinaOffices")}`, "");
      const note = g.china_offices[`note_${lang}`] || g.china_offices.note_zh;
      if (note) lines.push(note, "");
      for (const office of g.china_offices.offices) {
        const city = office[`city_${lang}`] || office.city_zh || "";
        const name = office[`name_${lang}`] || office.name_zh || "";
        const address = office[`address_${lang}`] || office.address_zh || "";
        lines.push(`- **${[city, name].filter(Boolean).join(" · ")}**${address ? ` — ${address}` : ""}${office.url ? ` [${L("officialSource")}](${office.url})` : ""}`);
      }
    }
    if (Array.isArray(g.official_links) && g.official_links.length) {
      lines.push("", `## ${L("official")}`, "");
      for (const link of g.official_links) {
        lines.push(`- [${link[`label_${zh()}`] || link.label_zh || link.url}](${link.url})`);
      }
    }
    const disclaimer = state.data ? (lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en) : "";
    if (disclaimer) lines.push("", "---", "", `> ${disclaimer}`);
    return lines.join("\n") + "\n";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  function buildChecklistHtml(g) {
    const checked = new Set(readChecks(`${CHECK_PREFIX}${g.id}`));
    const title = escapeHtml(guideTitle(g));
    const sub = escapeHtml(guideSub(g));
    const updated = escapeHtml(g[`updated_${zh()}`] || g.updated_zh || "");
    const disclaimer = escapeHtml(state.data ? (lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en) : "");
    const docs = (g.documents || []).map((doc, index) => {
      const name = escapeHtml(doc[`name_${zh()}`] || doc.name_zh || "");
      const detail = escapeHtml(doc[`detail_${zh()}`] || doc.detail_zh || "");
      return `<li><label><input type="checkbox" disabled${checked.has(index) ? " checked" : ""}> <strong>${name}</strong>${detail ? ` — <span>${detail}</span>` : ""}</label></li>`;
    }).join("\n");
    const tl = readTimeline(g.id);
    const rows = computeTimeline(g, tl.date, tl.lead);
    const timelineHtml = rows.length
      ? `<h2>${escapeHtml(L("timeline"))}</h2><p>${escapeHtml(L("timelineDate"))}: ${escapeHtml(formatDate(parseDate(tl.date)))} · ${escapeHtml(L("timelineLead"))}: ${escapeHtml(tl.lead)}</p><ol>${rows.map((row) => {
          const stepTitle = escapeHtml(row.step[`title_${zh()}`] || row.step.title_zh || "");
          return `<li><strong>${escapeHtml(formatDate(row.date))}</strong> — ${stepTitle} (${escapeHtml(row.weeksBefore)} ${escapeHtml(L("timelineWeeks"))})</li>`;
        }).join("")}</ol>`
      : "";
    const offices = g.china_offices && Array.isArray(g.china_offices.offices) && g.china_offices.offices.length
      ? `<h2>${escapeHtml(L("chinaOffices"))}</h2>${g.china_offices[`note_${lang}`] ? `<p>${escapeHtml(g.china_offices[`note_${lang}`])}</p>` : ""}<ul>${g.china_offices.offices.map((office) => {
          const city = escapeHtml(office[`city_${lang}`] || office.city_zh || "");
          const name = escapeHtml(office[`name_${lang}`] || office.name_zh || "");
          const address = escapeHtml(office[`address_${lang}`] || office.address_zh || "");
          const source = office.url ? ` <a href="${escapeHtml(office.url)}">${escapeHtml(L("officialSource"))}</a>` : "";
          return `<li><strong>${[city, name].filter(Boolean).join(" · ")}</strong>${address ? ` — <span>${address}</span>` : ""}${source}</li>`;
        }).join("")}</ul>`
      : "";
    const links = Array.isArray(g.official_links) && g.official_links.length
      ? `<h2>${escapeHtml(L("official"))}</h2><ul>${g.official_links.map((link) => {
          const label = escapeHtml(link[`label_${zh()}`] || link.label_zh || link.url);
          return `<li><a href="${escapeHtml(link.url)}">${label}</a></li>`;
        }).join("")}</ul>`
      : "";
    return `<!doctype html>
<html lang="${lang === "zh" ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — ${escapeHtml(L("documents"))}</title>
<style>
body { font: 15px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; max-width: 820px; margin: 32px auto; padding: 0 18px; color: #111; }
h1 { margin: 0 0 4px; font-size: 26px; }
h2 { margin: 22px 0 8px; font-size: 17px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
p { margin: 6px 0; }
.sub { color: #555; }
.meta { color: #666; font-size: 12px; }
ul, ol { margin: 8px 0; padding-left: 22px; }
li { margin: 6px 0; }
li span { color: #555; }
input[type=checkbox] { margin-right: 6px; }
blockquote { border-left: 3px solid #c9a45c; margin: 18px 0 0; padding: 8px 12px; color: #555; background: #faf7ef; }
</style>
</head>
<body>
<h1>${title}</h1>
<p class="sub">${sub}</p>
<p class="meta">${updated}</p>
<h2>${escapeHtml(L("documents"))}</h2>
<ul>
${docs}
</ul>
${timelineHtml}
${offices}
${links}
<blockquote>${disclaimer}</blockquote>
</body>
</html>
`;
  }

  function renderDocuments(g) {
    if (!Array.isArray(g.documents) || !g.documents.length) return;
    const key = `${CHECK_PREFIX}${g.id}`;
    let checked = readChecks(key).filter((i) => i >= 0 && i < g.documents.length);
    const head = node("div", "section-head");
    const title = node("h3", "", L("documents"));
    const progress = node("span", "doc-progress");
    const clear = node("button", "link-btn", L("clearChecks"));
    clear.type = "button";
    const update = () => {
      progress.textContent = `${checked.length} / ${g.documents.length} ${L("prepared")}`;
      clear.hidden = checked.length === 0;
    };
    head.append(title, progress, clear);
    const printBtn = node("button", "link-btn", L("printBtn"));
    printBtn.type = "button";
    printBtn.addEventListener("click", () => window.print());
    const exportBtn = node("button", "link-btn", L("exportTxt"));
    exportBtn.type = "button";
    exportBtn.addEventListener("click", () => downloadText(g));
    const mdBtn = node("button", "link-btn", L("exportMd"));
    mdBtn.type = "button";
    mdBtn.addEventListener("click", () => downloadMarkdown(g));
    const htmlBtn = node("button", "link-btn", L("exportHtml"));
    htmlBtn.type = "button";
    htmlBtn.addEventListener("click", () => downloadHtml(g));
    const docActions = node("div", "doc-actions");
    docActions.append(printBtn, exportBtn, mdBtn, htmlBtn);
    guideEl.append(head, node("p", "form-note-inline", L("checklistNote")), docActions);
    const ul = node("ul", "doc-list");
    g.documents.forEach((doc, index) => {
      const li = node("li", "doc-item");
      const label = node("label", "doc-check");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = checked.includes(index);
      li.classList.toggle("checked", cb.checked);
      const text = node("span", "doc-text");
      text.append(
        node("b", "", doc[`name_${zh()}`] || doc.name_zh || ""),
        node("span", "", doc[`detail_${zh()}`] || doc.detail_zh || ""),
      );
      cb.addEventListener("change", () => {
        if (cb.checked) checked = [...new Set([...checked, index])].sort((a, b) => a - b);
        else checked = checked.filter((n) => n !== index);
        writeChecks(key, checked);
        li.classList.toggle("checked", cb.checked);
        update();
      });
      label.append(cb, text);
      li.append(label);
      ul.append(li);
    });
    clear.addEventListener("click", () => {
      checked = [];
      writeChecks(key, checked);
      guideEl.textContent = "";
      renderGuide();
    });
    update();
    guideEl.append(ul);
  }

  function buildToc() {
    const headings = [...guideEl.querySelectorAll("h3")].filter((h) => h.textContent.trim());
    if (headings.length < 2) return;
    const nav = node("nav", "guide-toc");
    nav.setAttribute("aria-label", L("toc"));
    nav.append(node("span", "toc-label", L("toc")));
    const links = node("div", "toc-links");
    headings.forEach((heading, index) => {
      const id = `sec-${state.guideId}-${index}`;
      heading.id = id;
      const a = node("a", "toc-link", heading.textContent.trim());
      a.href = `#${id}`;
      links.append(a);
    });
    nav.append(links);
    const actions = guideEl.querySelector(".guide-actions");
    if (actions && actions.parentNode === guideEl) actions.after(nav);
    else guideEl.prepend(nav);
  }

  function renderDeepService(g) {
    const data = g.deep_service;
    if (!data) return;
    const wrap = node("section", "deep-service");
    wrap.append(node("h3", "", localField(data, "title") || L("deepService")));
    const intro = localField(data, "intro");
    if (intro) wrap.append(node("p", "invite-intro", intro));
    if (Array.isArray(data.sections) && data.sections.length) {
      const grid = node("div", "invite-grid");
      for (const sec of data.sections) {
        const card = node("section", "invite-card");
        card.append(node("h4", "", localField(sec, "title")));
        const ul = node("ul", "invite-list");
        for (const item of sec.items || []) {
          const li = node("li", "invite-item");
          li.append(node("p", "invite-note", pickText(item)));
          ul.append(li);
        }
        card.append(ul);
        grid.append(card);
      }
      wrap.append(grid);
    }
    if (Array.isArray(data.reminders) && data.reminders.length) {
      const ul = node("ul", "invite-reminders");
      for (const reminder of data.reminders) ul.append(node("li", "", pickText(reminder)));
      if (ul.childNodes.length) wrap.append(ul);
    }
    guideEl.append(wrap);
  }

  function renderInvitationLetters(g) {
    const data = g.invitation_letters;
    if (!data) return;
    guideEl.append(node("h3", "", localField(data, "title") || L("invitationLetters")));
    const intro = localField(data, "intro");
    if (intro) guideEl.append(node("p", "invite-intro", intro));
    if (Array.isArray(data.groups) && data.groups.length) {
      const grid = node("div", "invite-grid");
      for (const group of data.groups) {
        const card = node("section", "invite-card");
        card.append(node("h4", "", localField(group, "title")));
        const list = node("ul", "invite-list");
        for (const item of group.items || []) {
          const li = node("li", "invite-item");
          li.append(node("strong", "", localField(item, "name")));
          if (item.url) {
            const site = node("a", "invite-site", `${L("invitationSite")} ↗`);
            site.href = item.url;
            site.target = "_blank";
            site.rel = "noopener noreferrer";
            li.append(site);
          }
          const meta = [localField(item, "city"), localField(item, "dates")].filter(Boolean).join(" · ");
          if (meta) li.append(node("span", "invite-meta", meta));
          const statusLead = [localField(item, "status"), localField(item, "lead")].filter(Boolean).join(" · ");
          if (statusLead) li.append(node("span", "invite-meta invite-status", statusLead));
          const apply = localField(item, "apply");
          if (apply) li.append(node("p", "invite-note invite-apply", `${L("invitationApply")}: ${apply}`));
          const note = localField(item, "note");
          if (note) li.append(node("p", "invite-note", note));
          list.append(li);
        }
        card.append(list);
        grid.append(card);
      }
      guideEl.append(grid);
    }
    if (Array.isArray(data.reminders) && data.reminders.length) {
      const ul = node("ul", "invite-reminders");
      for (const reminder of data.reminders) ul.append(node("li", "", pickText(reminder)));
      if (ul.childNodes.length) guideEl.append(ul);
    }
  }

  function renderAdministrativeProcessing(g) {
    const data = g.administrative_processing;
    if (!data) return;
    guideEl.append(node("h3", "", localField(data, "title") || L("adminProcessing")));
    const summary = localField(data, "summary");
    if (summary) guideEl.append(node("p", "invite-intro", summary));
    if (Array.isArray(data.sections) && data.sections.length) {
      const grid = node("div", "invite-grid");
      for (const sec of data.sections) {
        const card = node("section", "invite-card");
        card.append(node("h4", "", localField(sec, "title")));
        const ul = node("ul", "invite-list");
        for (const item of sec.items || []) {
          const li = node("li", "invite-item");
          li.append(node("p", "invite-note", pickText(item)));
          ul.append(li);
        }
        card.append(ul);
        grid.append(card);
      }
      guideEl.append(grid);
    }
    const samples = data.sample_answers;
    if (samples) {
      const box = node("div", "sample-box");
      box.append(node("h4", "", localField(samples, "title")));
      const note = localField(samples, "note");
      if (note) box.append(node("p", "sample-note", note));
      for (const item of samples.items || []) {
        const answer = node("div", "sample-answer");
        answer.append(node("strong", "", localField(item, "title")));
        answer.append(node("p", "sample-text", item[lang] || item.en || item.zh || ""));
        box.append(answer);
      }
      guideEl.append(box);
    }
  }

  function renderB1B2Purposes(g) {
    const data = g.b1b2_purposes;
    if (!data) return;
    guideEl.append(node("h3", "", localField(data, "title") || L("b1b2Purposes")));
    const intro = localField(data, "intro");
    if (intro) guideEl.append(node("p", "invite-intro", intro));
    if (Array.isArray(data.groups) && data.groups.length) {
      const grid = node("div", "invite-grid");
      for (const group of data.groups) {
        const card = node("section", "invite-card");
        card.append(node("h4", "", localField(group, "title")));
        const ul = node("ul", "invite-list");
        for (const item of group.items || []) {
          const li = node("li", "invite-item");
          li.append(node("p", "invite-note", pickText(item)));
          ul.append(li);
        }
        card.append(ul);
        grid.append(card);
      }
      guideEl.append(grid);
    }
    if (Array.isArray(data.reminders) && data.reminders.length) {
      const ul = node("ul", "invite-reminders");
      for (const reminder of data.reminders) ul.append(node("li", "", pickText(reminder)));
      if (ul.childNodes.length) guideEl.append(ul);
    }
  }

  function renderStudentLeaveLetter(g) {
    const data = g.student_leave_letter;
    if (!data) return;
    guideEl.append(node("h3", "", localField(data, "title") || L("studentLeaveLetter")));
    const intro = localField(data, "intro");
    if (intro) guideEl.append(node("p", "invite-intro", intro));
    const blocks = [
      ["studentTemplateEn", data.template_en],
      ["studentTemplateZh", data.template_zh],
    ];
    for (const [key, text] of blocks) {
      if (!text) continue;
      const box = node("div", "template-box");
      box.append(node("h4", "", L(key)));
      box.append(node("pre", "template-text", text));
      guideEl.append(box);
    }
    if (Array.isArray(data.tips) && data.tips.length) {
      const ul = node("ul", "invite-reminders");
      for (const tip of data.tips) ul.append(node("li", "", pickText(tip)));
      if (ul.childNodes.length) guideEl.append(ul);
    }
  }

  function renderGuide() {
    guideEl.textContent = "";
    const g = state.data.guides.find((item) => item.id === state.guideId) || state.data.guides[0];
    if (!g) {
      guideEl.append(node("p", "guide-loading", L("missing")));
      return;
    }
    state.guideId = g.id;
    document.title = `${guideTitle(g)} · Visa guides — TheWorldIsFlatAgain`;

    guideEl.append(
      node("h2", "", guideTitle(g)),
      node("p", "g-sub", guideSub(g)),
      node("p", "g-meta", g[`updated_${zh()}`] || g.updated_zh || ""),
    );
    const tags = guideTags(g);
    if (tags.length) {
      const tagRow = node("div", "g-tags");
      for (const tag of tags) tagRow.append(node("span", "tag-pill", tagLabel(tag)));
      guideEl.append(tagRow);
    }
    guideEl.append(node("p", "g-summary", g[`summary_${zh()}`] || g.summary_zh || ""));

    const planRegion = g.plan_region === null ? null : (g.plan_region || g.id);
    if (planRegion) {
      const planLink = node("a", "official-link plan-link", L("planCta"));
      planLink.href = `plan.html?region=${encodeURIComponent(planRegion)}${lang === "en" ? "&lang=en" : ""}`;
      guideEl.append(node("p", "guide-actions"), planLink);
    }

    if (Array.isArray(g.official_links) && g.official_links.length) {
      guideEl.append(node("h3", "", L("official")));
      const links = node("div", "official-links");
      for (const link of g.official_links) {
        const a = node("a", "official-link", link[`label_${zh()}`] || link.label_zh || link.url);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        links.append(a);
      }
      guideEl.append(links);
    }

    if (Array.isArray(g.extended_links) && g.extended_links.length) {
      guideEl.append(node("h3", "", L("extended")));
      const links = node("div", "official-links extended-links");
      for (const link of g.extended_links) {
        const item = node("span", "extended-item");
        const a = node("a", "official-link extended-link", link[`label_${zh()}`] || link.label_zh || link.url);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        item.append(a);
        if (link.source_url) {
          const sourceLabel = link[`source_label_${zh()}`] || link.source_label_zh || link.source_url;
          const source = node("a", "source-link", `${L("officialSource")}: ${sourceLabel} ↗`);
          source.href = link.source_url;
          source.target = "_blank";
          source.rel = "noopener noreferrer";
          item.append(source);
        }
        links.append(item);
      }
      guideEl.append(links);
    }

    if (Array.isArray(g.eligibility) && g.eligibility.length) {
      guideEl.append(node("h3", "", L("eligibility")));
      const ul = node("ul", "eligibility-list");
      for (const item of g.eligibility) ul.append(node("li", "", pickText(item)));
      guideEl.append(ul);
    }

    renderDeepService(g);
    renderInvitationLetters(g);
    renderAdministrativeProcessing(g);
    renderB1B2Purposes(g);

    if (Array.isArray(g.types) && g.types.length) {
      guideEl.append(node("h3", "", L("types")));
      const list = node("div", "types");
      for (const item of g.types) {
        const card = node("div", "type-card");
        card.append(
          node("b", "", item[`name_${zh()}`] || item.name_zh || ""),
          node("span", "", item[`desc_${zh()}`] || item.desc_zh || ""),
        );
        list.append(card);
      }
      guideEl.append(list);
    }

    if (Array.isArray(g.steps) && g.steps.length) {
      guideEl.append(node("h3", "", L("steps")));
      const ol = node("ol", "steps");
      for (const step of g.steps) {
        const li = document.createElement("li");
        li.append(
          node("strong", "", step[`title_${zh()}`] || step.title_zh || ""),
          node("span", "", step[`detail_${zh()}`] || step.detail_zh || ""),
        );
        ol.append(li);
      }
      guideEl.append(ol);
    }

    renderAppointment(g);

    renderChinaOffices(g);

    renderPortals(g);

    renderTimeline(g);

    renderDocuments(g);

    renderStudentLeaveLetter(g);

    if (g.fees || g.timing) {
      guideEl.append(node("h3", "", L("feesTiming")));
      const grid = node("div", "info-grid");
      if (g.fees) {
        const card = node("div", "info-card");
        card.append(node("b", "", L("fees")), node("p", "", pickText(g.fees)));
        grid.append(card);
      }
      if (g.timing) {
        const card = node("div", "info-card");
        card.append(node("b", "", L("timing")), node("p", "", pickText(g.timing)));
        grid.append(card);
      }
      guideEl.append(grid);
    }

    if (Array.isArray(g.after_arrival) && g.after_arrival.length) {
      guideEl.append(node("h3", "", L("afterArrival")));
      const ul = node("ul", "eligibility-list");
      for (const item of g.after_arrival) ul.append(node("li", "", pickText(item)));
      guideEl.append(ul);
    }

    if (Array.isArray(g.faq) && g.faq.length) {
      guideEl.append(node("h3", "", L("faq")));
      const list = node("div", "faq-list");
      for (const item of g.faq) {
        const details = document.createElement("details");
        details.className = "faq-item";
        details.append(
          node("summary", "", item[`q_${zh()}`] || item.q_zh || ""),
          node("p", "", item[`a_${zh()}`] || item.a_zh || ""),
        );
        list.append(details);
      }
      guideEl.append(list);
    }

    if (Array.isArray(g.notes) && g.notes.length) {
      guideEl.append(node("h3", "", L("notes")));
      const ul = node("ul", "notes");
      for (const note of g.notes) {
        ul.append(node("li", "", note[zh()] || note.zh || note.en || ""));
      }
      guideEl.append(ul);
    }

    renderUniversities(g);

    buildToc();

    if (g.region_id) {
      const a = node("a", "region-link", L("region"));
      a.href = `../${g.region_id}/`;
      guideEl.append(a);
    }
  }

  function updateUrl() {
    const url = new URL(location.href);
    if (state.guideId) url.searchParams.set("guide", state.guideId);
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
  }

  function selectGuide(id) {
    if (!state.data) return;
    state.guideId = state.data.guides.some((g) => g.id === id) ? id : state.data.guides[0].id;
    renderList();
    renderGuide();
    updateUrl();
  }

  function setLang(next) {
    lang = next === "en" ? "en" : "zh";
    localStorage.setItem(KEY, lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
    applyStatic();
    renderBackupPreview();
    if (state.backupStatus) setBackupStatus("");
    if (state.data) {
      renderTagFilter();
      renderRegionFilter();
      renderList();
      renderSearch();
      renderCompareTray();
      renderCompare();
      renderGuide();
    }
  }

  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  if (backupExportBtn) backupExportBtn.addEventListener("click", exportBackup);
  if (backupImportBtn && backupFileInput) {
    backupImportBtn.addEventListener("click", () => backupFileInput.click());
    backupFileInput.addEventListener("change", () => {
      const file = backupFileInput.files && backupFileInput.files[0];
      backupFileInput.value = "";
      if (file) handleBackupFile(file);
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      renderList();
      renderSearch();
      syncSearchUrl();
    });
  }
  if (regionFilter) {
    regionFilter.addEventListener("change", () => {
      state.filterRegion = regionFilter.value;
      renderList();
      renderSearch();
    });
  }

  function init(data, universities) {
    state.data = data;
    state.universities = universities;
    state.query = qp.get("q") || "";
    if (searchInput) searchInput.value = state.query;
    const wantedTag = qp.get("tag") || "";
    state.filterTag = TAG_KEYS[wantedTag] ? wantedTag : "";
    state.compareIds = [];
    for (const raw of (qp.get("compare") || "").split(",")) {
      const id = raw.trim();
      if (!id || state.compareIds.includes(id) || state.compareIds.length >= 3) continue;
      if (data.guides.some((g) => g.id === id)) state.compareIds.push(id);
    }
    const requested = qp.get("guide");
    state.guideId = data.guides.some((g) => g.id === requested)
      ? requested
      : (data.guides[0] && data.guides[0].id) || null;
    applyStatic();
    renderTagFilter();
    renderRegionFilter();
    renderList();
    renderSearch();
    renderCompareTray();
    renderCompare();
    renderGuide();
    if (qp.has("tag")) syncFilterUrl();
    if (qp.has("compare")) syncCompareUrl();
  }

  applyStatic();
  guideEl.append(node("p", "guide-loading", L("loading")));
  Promise.all([
    fetch("data/guides.json").then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }),
    fetch("data/universities.json").then((response) => (response.ok ? response.json() : null)).catch(() => null),
  ])
    .then(([data, universities]) => init(data, universities))
    .catch(() => {
      guideEl.textContent = "";
      guideEl.append(node("p", "guide-loading", L("error")));
    });
})();

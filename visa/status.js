// Local-only visa application status & appointment tracker.
// Records stay in this browser's localStorage and are never uploaded.
(() => {
  "use strict";

  const LANG_KEY = "usaciv.lang";
  const STATUS_KEY = "twifa.appstatus.v1";
  const VIEW_KEY = "twifa.status.view.v1";
  const qp = new URLSearchParams(location.search);
  const storedLang = localStorage.getItem(LANG_KEY);
  let lang = qp.get("lang") === "zh" || qp.get("lang") === "en"
    ? qp.get("lang")
    : storedLang === "zh" || storedLang === "en"
      ? storedLang
      : "zh";
  if (qp.get("lang") === "zh" || qp.get("lang") === "en") localStorage.setItem(LANG_KEY, lang);

  const STAGES = [
    { id: "preparing", label: { zh: "准备中", en: "Preparing" } },
    { id: "scheduled", label: { zh: "已预约/生物信息", en: "Appointment / biometrics booked" } },
    { id: "submitted", label: { zh: "已递交/已面谈", en: "Submitted / interviewed" } },
    { id: "processing", label: { zh: "审理中/行政审核", en: "Processing / administrative review" } },
    { id: "request", label: { zh: "补件/补充材料", en: "Additional documents requested" } },
    { id: "approved", label: { zh: "已获签", en: "Approved" } },
    { id: "refused", label: { zh: "拒签", en: "Refused" } },
    { id: "withdrawn", label: { zh: "撤回/暂缓", en: "Withdrawn / on hold" } },
  ];
  const FIELD_DEFS = [
    { key: "appointment_date", id: "status-appointment_date", type: "date", label: { zh: "预约/生物信息日期", en: "Appointment / biometrics date" } },
    { key: "appointment_time", id: "status-appointment_time", type: "time", label: { zh: "预约时间", en: "Appointment time" } },
    { key: "center", id: "status-center", type: "text", label: { zh: "领区/签证中心/地点", en: "Consular district / visa centre / location" } },
    { key: "submission_date", id: "status-submission_date", type: "date", label: { zh: "递交/面谈日期", en: "Submission / interview date" } },
    { key: "decision_date", id: "status-decision_date", type: "date", label: { zh: "预计/实际出结果日期", en: "Expected / actual decision date" } },
    { key: "request_due", id: "status-request_due", type: "date", label: { zh: "补件截止日期", en: "Additional documents deadline" } },
    { key: "passport_status", id: "status-passport_status", type: "text", label: { zh: "护照状态", en: "Passport status" } },
    { key: "notes", id: "status-notes", type: "textarea", label: { zh: "备注", en: "Notes" } },
  ];
  const EMPTY_RECORD = {
    stage: "preparing", appointment_date: "", appointment_time: "", center: "",
    submission_date: "", decision_date: "", request_due: "", passport_status: "", notes: "",
  };

  const LABEL = {
    disclaimer: {
      zh: "本页为本地申请状态与日期整理工具，只读取/保存当前浏览器记录，不上传；不构成法律意见、签证代办或获签保证，官方预约与结果以使领馆或签证中心通知为准。",
      en: "General information and a local application-status/date tracker only; records stay in this browser and are not uploaded. Not legal advice, visa representation or a guarantee — official bookings/results follow the mission or visa centre.",
    },
    loading: { zh: "正在加载签证指南…", en: "Loading visa guides…" },
    loadError: { zh: "签证指南数据加载失败，请稍后重试。", en: "Could not load visa guide data. Please try again later." },
    destLabel: { zh: "目的地/签证指南", en: "Destination / visa guide" },
    stageLabel: { zh: "当前阶段", en: "Current stage" },
    saved: { zh: "已自动保存在本浏览器。", en: "Auto-saved in this browser." },
    storageUnavailable: { zh: "浏览器本地存储不可用；状态仅在本次打开有效。", en: "Browser storage is unavailable; status only lasts for this page open." },
    cleared: { zh: "已清除当前目的地的申请状态记录。", en: "Cleared the application status for this destination." },
    clearConfirm: { zh: "确定清除当前目的地的申请状态与日期记录吗？此操作不可撤销。", en: "Clear the application status and dates for this destination? This cannot be undone." },
    copied: { zh: "申请状态摘要已复制到剪贴板。", en: "Application summary copied to clipboard." },
    copyFailed: { zh: "复制失败，请手动选择文本。", en: "Copy failed; select the text manually." },
    exported: { zh: "已导出申请状态摘要。", en: "Application summary exported." },
    exportedIcs: { zh: "已导出日历文件（.ics）。", en: "Calendar file (.ics) exported." },
    exportedAllIcs: { zh: "已导出全部申请的日历文件（.ics）。", en: "Calendar file (.ics) for all applications exported." },
    icsEmpty: { zh: "还没有可导出的日期；请先填写预约/递交/补件/出结果日期。", en: "No dates to export yet; add an appointment, submission, deadline or decision date first." },
    icsUnavailable: { zh: "日历导出组件不可用。", en: "Calendar export helper is unavailable." },
    noRecord: { zh: "尚未记录这个目的地的申请状态；选择阶段或填写日期后会自动保存到本浏览器。", en: "No application status recorded for this destination yet; choose a stage or enter dates to save locally." },
    notRecorded: { zh: "尚未记录", en: "Not recorded" },
    currentTitle: { zh: "当前申请", en: "Current application" },
    overviewTitle: { zh: "已记录的申请", en: "Recorded applications" },
    overviewEmpty: { zh: "还没有保存任何申请状态；在左侧选择阶段或填写日期即可自动保存。", en: "No application status saved yet; choose a stage or enter dates on the left to save locally." },
    overviewCount: { zh: "共 {n} 个申请记录", en: "{n} application record(s)" },
    nextLabel: { zh: "下一步建议", en: "Suggested next step" },
    guidePreparingTitle: { zh: "继续准备申请材料", en: "Continue preparing documents" },
    guidePreparingDetail: { zh: "打开准备中心查看资料卡、清单、时间线与面谈进度；准备好后再预约或递交。", en: "Open the preparation center to review profile, checklist, timeline and interview progress before booking or submitting." },
    guideScheduledTitle: { zh: "准备预约/生物信息与面谈", en: "Prepare for your appointment/biometrics and interview" },
    guideScheduledDetail: { zh: "核对预约确认、地点与携带材料；可先看面谈/递签问答准备。", en: "Check your appointment confirmation, location and required documents; review interview/submission Q&A prep." },
    guideSubmittedTitle: { zh: "保存递交凭证并留意审理通知", en: "Keep submission receipts and watch for notices" },
    guideSubmittedDetail: { zh: "保存收据/回执并关注官方账户或邮件；未出结果前避免不可退改行程。", en: "Keep receipts/acknowledgements and check official accounts/email; avoid non-refundable travel before the outcome." },
    guideProcessingTitle: { zh: "案件审理/行政审核中", en: "Application is processing / in administrative review" },
    guideProcessingDetail: { zh: "审理与行政审核时长不确定；按官方通知补件，保留通知与提交凭证，不要轻信非官方催签渠道。", en: "Processing and administrative review timing is uncertain; respond to official requests and keep notices/receipts. Avoid unofficial expediting claims." },
    guideRequestTitle: { zh: "尽快按官方通知补件", en: "Respond to the document request promptly" },
    guideRequestDetail: { zh: "核对补件清单与截止日期，通过官方渠道逐项提交并保留凭证。", en: "Check the requested items and deadline, submit through official channels item by item and keep receipts." },
    guideApprovedTitle: { zh: "核对签证信息与入境安排", en: "Check visa details and travel arrangements" },
    guideApprovedDetail: { zh: "核对姓名、护照号、签证类别、有效期、入境次数与停留条件；签证有效期不等于每次入境允许停留期。", en: "Check name, passport number, category, validity, entries and stay conditions; visa validity is not the same as the stay permitted on entry." },
    guideRefusedTitle: { zh: "先阅读拒签通知再决定下一步", en: "Read the refusal notice before deciding next steps" },
    guideRefusedDetail: { zh: "了解具体拒签理由，评估补充证据或调整计划；可回看面谈/递签问答，不要原样重复提交。", en: "Understand the specific refusal reasons and consider stronger evidence or changed plans; review interview/submission prep and avoid resubmitting unchanged." },
    guideWithdrawnTitle: { zh: "申请已撤回/暂缓", en: "Application withdrawn / on hold" },
    guideWithdrawnDetail: { zh: "保留相关记录与凭证；重新申请前检查条件是否变化，再回到准备中心安排步骤。", en: "Keep records and receipts; before reapplying check what changed and return to the preparation center." },
    openPrepare: { zh: "打开准备中心 ↗", en: "Open preparation center ↗" },
    openGuide: { zh: "打开完整指南 ↗", en: "Open the full guide ↗" },
    openInterview: { zh: "打开面谈问答 ↗", en: "Open interview prep ↗" },
    dayLeft: { zh: "还有 {n} 天", en: "{n} days left" },
    dayToday: { zh: "就是今天", en: "Today" },
    dayPast: { zh: "已过 {n} 天", en: "{n} days ago" },
    summaryTitle: { zh: "申请状态与预约追踪 — 摘要", en: "Application status & appointment tracker — summary" },
    summaryDest: { zh: "目的地", en: "Destination" },
    summaryStage: { zh: "当前阶段", en: "Current stage" },
    summaryDates: { zh: "关键日期与信息", en: "Key dates and details" },
    summaryNext: { zh: "下一步建议", en: "Suggested next step" },
    summaryNote: { zh: "仅整理本地记录，请以官方预约/签证结果通知为准。", en: "Local records only; official booking/visa notices prevail." },
    notSet: { zh: "未填写", en: "Not set" },
    icsAppointment: { zh: "预约/生物信息", en: "Appointment / biometrics" },
    icsSubmission: { zh: "递交/面谈", en: "Submission / interview" },
    icsRequest: { zh: "补件截止", en: "Documents deadline" },
    icsDecision: { zh: "预计/实际出结果", en: "Expected / actual decision" },
  };

  const destSelect = document.getElementById("status-destination");
  const stageSelect = document.getElementById("status-stage");
  const currentEl = document.getElementById("status-current");
  const overviewEl = document.getElementById("status-overview");
  const countEl = document.getElementById("status-count");
  const messageEl = document.getElementById("status-message");
  const printSummaryEl = document.getElementById("print-summary");
  const langButton = document.getElementById("lang");
  const disclaimerEl = document.getElementById("disclaimer");

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const L = (key) => (LABEL[key] ? LABEL[key][lang] : key);
  const pick = (obj) => (obj ? (obj[lang] || obj.zh || obj.en || "") : "");

  function readJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function normalizeRecord(raw) {
    const base = { ...EMPTY_RECORD };
    if (!raw || typeof raw !== "object") return base;
    if (STAGES.some((stage) => stage.id === raw.stage)) base.stage = raw.stage;
    for (const field of FIELD_DEFS) {
      if (typeof raw[field.key] === "string") base[field.key] = raw[field.key];
    }
    return base;
  }

  function readRecords() {
    const raw = readJSON(STATUS_KEY, {});
    const out = {};
    if (!raw || typeof raw !== "object") return out;
    for (const [id, record] of Object.entries(raw)) {
      if (typeof id === "string" && id && record && typeof record === "object") out[id] = normalizeRecord(record);
    }
    return out;
  }

  function savedDest() {
    try {
      const value = localStorage.getItem(VIEW_KEY);
      if (value) return value;
    } catch {
      // Ignore storage errors.
    }
    return qp.get("dest") || "us";
  }

  const state = {
    guides: [],
    loaded: false,
    dest: savedDest(),
    records: readRecords(),
    statusTimer: 0,
  };

  function setMessage(text, autoClear) {
    if (!messageEl) return;
    messageEl.textContent = text || "";
    clearTimeout(state.statusTimer);
    if (autoClear && text) {
      state.statusTimer = setTimeout(() => {
        if (messageEl) messageEl.textContent = "";
      }, 4500);
    }
  }

  function saveRecords() {
    try {
      localStorage.setItem(STATUS_KEY, JSON.stringify(state.records));
      return true;
    } catch {
      return false;
    }
  }

  function saveView() {
    try {
      localStorage.setItem(VIEW_KEY, state.dest);
    } catch {
      // Ignore storage errors.
    }
  }

  function applyStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh]")) {
      el.textContent = lang === "zh" ? (el.dataset.zh || "") : (el.dataset.en || "");
    }
    for (const el of document.querySelectorAll("[data-placeholder-zh]")) {
      el.placeholder = lang === "zh" ? (el.dataset.placeholderZh || "") : (el.dataset.placeholderEn || "");
    }
    if (disclaimerEl) disclaimerEl.textContent = L("disclaimer");
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    const selected = [...(stageSelect ? stageSelect.options : [])].find((option) => option.value === currentStage());
    if (selected) selected.textContent = lang === "zh" ? (selected.dataset.zh || "") : (selected.dataset.en || "");
  }

  function guideTitle(guide) {
    return guide ? (guide[`title_${lang}`] || guide.title_zh || guide.title_en || guide.id) : "";
  }

  function currentGuide() {
    return state.guides.find((g) => g.id === state.dest) || state.guides[0] || null;
  }

  function currentRecord() {
    return state.records[state.dest] || null;
  }

  function currentStage() {
    const record = currentRecord();
    return record ? record.stage : "preparing";
  }

  function stageLabel(id) {
    const found = STAGES.find((stage) => stage.id === id);
    return found ? pick(found.label) : id;
  }

  function populateDestinations() {
    if (!destSelect) return;
    destSelect.textContent = "";
    if (!state.guides.length) {
      destSelect.append(new Option(L("loadError"), state.dest));
      destSelect.disabled = true;
      return;
    }
    destSelect.disabled = false;
    for (const guide of state.guides) destSelect.append(new Option(guideTitle(guide), guide.id));
    if (!state.guides.some((g) => g.id === state.dest)) state.dest = state.guides[0].id;
    destSelect.value = state.dest;
  }

  function loadFields() {
    const record = currentRecord();
    if (stageSelect) stageSelect.value = record ? record.stage : "preparing";
    for (const field of FIELD_DEFS) {
      const el = document.getElementById(field.id);
      if (el) el.value = record ? (record[field.key] || "") : "";
    }
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
    const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function dayInfo(value) {
    const target = parseDate(value);
    if (!target) return "";
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((target.getTime() - today.getTime()) / 86400000);
    if (days > 0) return L("dayLeft").replace("{n}", days);
    if (days === 0) return L("dayToday");
    return L("dayPast").replace("{n}", Math.abs(days));
  }

  function stageGuide(record) {
    const dest = encodeURIComponent(state.dest);
    if (record.stage === "scheduled") return { title: L("guideScheduledTitle"), detail: L("guideScheduledDetail"), href: "interview.html", link: L("openInterview") };
    if (record.stage === "submitted") return { title: L("guideSubmittedTitle"), detail: L("guideSubmittedDetail"), href: "prepare.html", link: L("openPrepare") };
    if (record.stage === "submitted") return { title: L("guideSubmittedTitle"), detail: L("guideSubmittedDetail"), href: "prepare.html", link: L("openPrepare") };
    if (record.stage === "processing") return { title: L("guideProcessingTitle"), detail: L("guideProcessingDetail"), href: `index.html?guide=${dest}`, link: L("openGuide") };
    if (record.stage === "request") return { title: L("guideRequestTitle"), detail: L("guideRequestDetail"), href: `index.html?guide=${dest}`, link: L("openGuide") };
    if (record.stage === "approved") return { title: L("guideApprovedTitle"), detail: L("guideApprovedDetail"), href: `index.html?guide=${dest}`, link: L("openGuide") };
    if (record.stage === "refused") return { title: L("guideRefusedTitle"), detail: L("guideRefusedDetail"), href: "interview.html", link: L("openInterview") };
    if (record.stage === "withdrawn") return { title: L("guideWithdrawnTitle"), detail: L("guideWithdrawnDetail"), href: "prepare.html", link: L("openPrepare") };
    return { title: L("guidePreparingTitle"), detail: L("guidePreparingDetail"), href: "prepare.html", link: L("openPrepare") };
  }

  function renderCurrent() {
    if (!currentEl) return;
    currentEl.textContent = "";
    const guide = currentGuide();
    const record = currentRecord();
    const head = node("div", "current-head");
    const titleWrap = node("div");
    titleWrap.append(
      node("h2", "", guide ? guideTitle(guide) : L("currentTitle")),
      node("p", "current-sub", record ? `${L("summaryStage")}: ${stageLabel(record.stage)}` : L("noRecord")),
    );
    const badge = node("span", record ? `stage-badge stage-${record.stage}` : "stage-badge", record ? stageLabel(record.stage) : L("notRecorded"));
    head.append(titleWrap, badge);
    currentEl.append(head);

    if (!record) {
      const links = node("div", "current-links");
      const guideLink = node("a", "", L("openGuide"));
      guideLink.href = `index.html?guide=${encodeURIComponent(state.dest)}`;
      const prepLink = node("a", "", L("openPrepare"));
      prepLink.href = "prepare.html";
      links.append(guideLink, prepLink);
      currentEl.append(links);
      return;
    }

    const suggestion = stageGuide(record);
    const nextBox = node("div", "current-next");
    nextBox.append(node("h3", "", L("nextLabel")), node("p", "", suggestion.title), node("p", "", suggestion.detail));
    const nextLink = node("a", "", suggestion.link);
    nextLink.href = suggestion.href;
    nextBox.append(nextLink);
    currentEl.append(nextBox);

    const dateDefs = FIELD_DEFS.filter((field) => field.type === "date" || field.type === "time");
    const rows = [];
    const appt = [
      record.appointment_date ? `${record.appointment_date}${dayInfo(record.appointment_date) ? `（${dayInfo(record.appointment_date)}）` : ""}` : "",
      record.appointment_time || "",
      record.center || "",
    ].filter(Boolean).join(" · ");
    if (appt) rows.push([L("icsAppointment"), appt]);
    if (record.submission_date) rows.push([L("icsSubmission"), `${record.submission_date}${dayInfo(record.submission_date) ? `（${dayInfo(record.submission_date)}）` : ""}`]);
    if (record.decision_date) rows.push([L("icsDecision"), `${record.decision_date}${dayInfo(record.decision_date) ? `（${dayInfo(record.decision_date)}）` : ""}`]);
    if (record.request_due) rows.push([L("icsRequest"), `${record.request_due}${dayInfo(record.request_due) ? `（${dayInfo(record.request_due)}）` : ""}`]);
    if (record.passport_status) rows.push([LABEL.passport_status ? pick(LABEL.passport_status) : (lang === "zh" ? "护照状态" : "Passport status"), record.passport_status]);
    if (record.center && !record.appointment_date) rows.push([lang === "zh" ? "领区/签证中心/地点" : "Consular district / visa centre / location", record.center]);
    if (rows.length) {
      const list = node("div", "current-dates");
      for (const [label, value] of rows) {
        const row = node("div", "current-date-row");
        row.append(node("span", "cd-label", label), node("span", "cd-value", value));
        list.append(row);
      }
      currentEl.append(list);
    }
    if (record.notes) currentEl.append(node("p", "current-notes", record.notes));

    const links = node("div", "current-links");
    const guideLink = node("a", "", L("openGuide"));
    guideLink.href = `index.html?guide=${encodeURIComponent(state.dest)}`;
    const prepLink = node("a", "", L("openPrepare"));
    prepLink.href = "prepare.html";
    links.append(guideLink, prepLink);
    currentEl.append(links);
  }

  function nextDateLabel(record) {
    const dates = [record.appointment_date, record.submission_date, record.request_due, record.decision_date].filter(Boolean).sort();
    if (!dates.length) return "";
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const next = dates.find((date) => date >= todayKey) || dates[dates.length - 1];
    return `${next}${dayInfo(next) ? `（${dayInfo(next)}）` : ""}`;
  }

  function renderOverview() {
    if (!overviewEl) return;
    overviewEl.textContent = "";
    const entries = state.guides
      .filter((guide) => state.records[guide.id])
      .map((guide) => ({ guide, record: state.records[guide.id] }));
    if (countEl) countEl.textContent = L("overviewCount").replace("{n}", entries.length);
    if (!entries.length) {
      overviewEl.append(node("p", "overview-empty", L("overviewEmpty")));
      return;
    }
    for (const entry of entries) {
      const button = node("button", entry.guide.id === state.dest ? "status-row active" : "status-row");
      button.type = "button";
      const left = node("div");
      left.append(node("span", "row-title", guideTitle(entry.guide)));
      const next = nextDateLabel(entry.record);
      const meta = [`${stageLabel(entry.record.stage)}`];
      if (next) meta.push(next);
      left.append(document.createTextNode(" "), node("span", "row-meta", meta.join(" · ")));
      const badge = node("span", `stage-badge stage-${entry.record.stage}`, stageLabel(entry.record.stage));
      button.append(left, badge);
      button.addEventListener("click", () => {
        state.dest = entry.guide.id;
        saveView();
        if (destSelect) destSelect.value = state.dest;
        loadFields();
        renderAll();
      });
      overviewEl.append(button);
    }
  }

  function buildSummaryText(style) {
    const guide = currentGuide();
    const record = currentRecord();
    const lines = [];
    const heading = (text) => lines.push(style === "md" ? `# ${text}` : text);
    heading(L("summaryTitle"));
    lines.push("");
    lines.push(style === "md" ? `- **${L("summaryDest")}**: ${guide ? guideTitle(guide) : state.dest}` : `${L("summaryDest")}: ${guide ? guideTitle(guide) : state.dest}`);
    lines.push(style === "md" ? `- **${L("summaryStage")}**: ${record ? stageLabel(record.stage) : L("notRecorded")}` : `${L("summaryStage")}: ${record ? stageLabel(record.stage) : L("notRecorded")}`);
    lines.push("", style === "md" ? `## ${L("summaryDates")}` : L("summaryDates"));
    if (!record) {
      lines.push(L("noRecord"));
    } else {
      for (const field of FIELD_DEFS) {
        const value = record[field.key];
        if (!value) continue;
        const label = pick(field.label);
        const suff = field.type === "date" && dayInfo(value) ? `（${dayInfo(value)}）` : "";
        lines.push(style === "md" ? `- **${label}**: ${value}${suff}` : `${label}: ${value}${suff}`);
      }
      const suggestion = stageGuide(record);
      lines.push("", style === "md" ? `## ${L("summaryNext")}` : L("summaryNext"), `${suggestion.title} — ${suggestion.detail}`);
    }
    lines.push("", L("summaryNote"));
    return lines.join("\n");
  }

  function updatePrintSummary() {
    if (printSummaryEl) printSummaryEl.textContent = buildSummaryText("txt");
  }

  function renderAll() {
    renderCurrent();
    renderOverview();
    updatePrintSummary();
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

  function copyText(text) {
    const done = () => setMessage(L("copied"), true);
    const fail = () => setMessage(L("copyFailed"), true);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        if (fallbackCopy(text)) done();
        else fail();
      });
    } else if (fallbackCopy(text)) done();
    else fail();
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
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSummary(style) {
    if (style === "md") downloadFile("visa-application-status.md", `${buildSummaryText("md")}\n`, "text/markdown;charset=utf-8");
    else downloadFile("visa-application-status.txt", `${buildSummaryText("txt")}\n`, "text/plain;charset=utf-8");
    setMessage(L("exported"), true);
  }

  function buildIcsEvents(record, guide) {
    if (!record || !window.TWIFATimelineIcs) return [];
    const title = guide ? guideTitle(guide) : state.dest;
    const events = [];
    const add = (kind, date, labelKey, description) => {
      if (!parseDate(date)) return;
      events.push({
        uid: `status-${guide ? guide.id : state.dest}-${kind}@theworldisflatagain`,
        date,
        summary: `${L(labelKey)} — ${title}`,
        description: description || "",
      });
    };
    const centerParts = [record.appointment_time, record.center].filter(Boolean).join(" · ");
    add("appointment", record.appointment_date, "icsAppointment", centerParts);
    add("submission", record.submission_date, "icsSubmission", record.center || "");
    add("request", record.request_due, "icsRequest", record.notes || "");
    add("decision", record.decision_date, "icsDecision", record.notes || "");
    return events;
  }

  function exportIcs() {
    if (!window.TWIFATimelineIcs) {
      setMessage(L("icsUnavailable"), true);
      return;
    }
    const record = currentRecord();
    const events = buildIcsEvents(record, currentGuide());
    if (!events.length) {
      setMessage(L("icsEmpty"), true);
      return;
    }
    const ics = window.TWIFATimelineIcs.build({
      name: `${currentGuide() ? guideTitle(currentGuide()) : state.dest} — ${L("summaryTitle")}`,
      events,
    });
    if (!ics) {
      setMessage(L("icsEmpty"), true);
      return;
    }
    downloadFile(`application-status-${state.dest}.ics`, ics, "text/calendar;charset=utf-8");
    setMessage(L("exportedIcs"), true);
  }

  function exportAllIcs() {
    if (!window.TWIFATimelineIcs) {
      setMessage(L("icsUnavailable"), true);
      return;
    }
    const events = [];
    for (const guide of state.guides) {
      const record = state.records[guide.id];
      if (!record) continue;
      events.push(...buildIcsEvents(record, guide));
    }
    if (!events.length) {
      setMessage(L("icsEmpty"), true);
      return;
    }
    const ics = window.TWIFATimelineIcs.build({
      name: `${L("summaryTitle")} — All applications`,
      events,
    });
    if (!ics) {
      setMessage(L("icsEmpty"), true);
      return;
    }
    downloadFile("application-status-all.ics", ics, "text/calendar;charset=utf-8");
    setMessage(L("exportedAllIcs"), true);
  }

  function updateRecordField(key, value) {
    if (!state.records[state.dest]) state.records[state.dest] = normalizeRecord(null);
    state.records[state.dest][key] = String(value || "");
    const saved = saveRecords();
    setMessage(saved ? L("saved") : L("storageUnavailable"), false);
    renderCurrent();
    renderOverview();
    updatePrintSummary();
  }

  function clearCurrent() {
    if (!currentRecord()) return;
    if (!window.confirm(L("clearConfirm"))) return;
    delete state.records[state.dest];
    saveRecords();
    loadFields();
    renderAll();
    setMessage(L("cleared"), true);
  }

  function setLang(next) {
    lang = next === "en" ? "en" : "zh";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage errors.
    }
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
    applyStatic();
    populateDestinations();
    loadFields();
    renderAll();
  }

  if (destSelect) {
    destSelect.addEventListener("change", () => {
      state.dest = destSelect.value;
      saveView();
      loadFields();
      renderAll();
    });
  }
  if (stageSelect) {
    stageSelect.addEventListener("change", () => updateRecordField("stage", stageSelect.value));
  }
  for (const field of FIELD_DEFS) {
    const el = document.getElementById(field.id);
    if (!el) continue;
    el.addEventListener("input", () => updateRecordField(field.key, el.value));
    el.addEventListener("change", () => updateRecordField(field.key, el.value));
  }
  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  const copyBtn = document.getElementById("status-copy");
  const exportTxtBtn = document.getElementById("status-export-txt");
  const exportMdBtn = document.getElementById("status-export-md");
  const exportIcsBtn = document.getElementById("status-export-ics");
  const exportAllIcsBtn = document.getElementById("status-export-all-ics");
  const printBtn = document.getElementById("status-print");
  const clearBtn = document.getElementById("status-clear");
  if (copyBtn) copyBtn.addEventListener("click", () => copyText(buildSummaryText("txt")));
  if (exportTxtBtn) exportTxtBtn.addEventListener("click", () => exportSummary("txt"));
  if (exportMdBtn) exportMdBtn.addEventListener("click", () => exportSummary("md"));
  if (exportIcsBtn) exportIcsBtn.addEventListener("click", exportIcs);
  if (exportAllIcsBtn) exportAllIcsBtn.addEventListener("click", exportAllIcs);
  if (printBtn) printBtn.addEventListener("click", () => window.print());
  if (clearBtn) clearBtn.addEventListener("click", clearCurrent);

  applyStatic();
  setMessage(L("loading"), false);
  fetch("data/guides.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      state.guides = Array.isArray(data.guides) ? data.guides : [];
      state.loaded = true;
      if (!state.guides.some((g) => g.id === state.dest)) state.dest = state.guides[0] ? state.guides[0].id : "us";
      setMessage("", false);
      applyStatic();
      populateDestinations();
      loadFields();
      renderAll();
    })
    .catch(() => {
      setMessage(L("loadError"), false);
      populateDestinations();
      loadFields();
      renderAll();
    });
})();

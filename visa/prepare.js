// Local-only visa preparation center: reads existing browser-local records
// and summarises progress with next-step suggestions. Nothing is uploaded.
(() => {
  "use strict";

  const LANG_KEY = "usaciv.lang";
  const PREP_KEY = "twifa.prepare.v1";
  const PROFILE_KEY = "twifa.profile.v1";
  const CHECK_PREFIX = "twifa.checklist.v1.";
  const TIMELINE_PREFIX = "twifa.timeline.v1.";
  const INTERVIEW_KEY = "twifa.interview.v1";
  const LETTERS_KEY = "twifa.letters.v1";
  const APPSTATUS_KEY = "twifa.appstatus.v1";
  const IDENTITY_KEY = "twifa.identity.v1";
  const IDENTITY_LABELS = {
    employee: { zh: "在职受雇", en: "Employed" },
    self_employed: { zh: "自雇/企业主", en: "Self-employed / business owner" },
    student: { zh: "在读学生", en: "Student" },
    retired: { zh: "退休", en: "Retired" },
    unemployed: { zh: "无业/其他", en: "Unemployed / other" },
  };
  const IDENTITY_ITEMS = {
    employee: [
      { zh: "在职证明（职位、收入、入职时间、准假/保留职位说明）", en: "Employment letter (position, income, start date, leave/return-to-work statement)" },
      { zh: "近 6 个月工资流水或银行流水", en: "Last 6 months of salary/bank statements" },
      { zh: "社保或个税记录（如适用）", en: "Social insurance or tax records (if applicable)" },
      { zh: "公司营业执照复印件（如商务/公司要求）", en: "Company business licence copy (if required for business/company)" },
    ],
    self_employed: [
      { zh: "营业执照 / 公司注册证明", en: "Business licence / company registration" },
      { zh: "公司银行流水、纳税记录或经营流水", en: "Company bank statements, tax records or business transaction records" },
      { zh: "公司简介、合同或业务证明", en: "Company profile, contracts or business proof" },
      { zh: "法人/股东身份证明及股权关系材料（如适用）", en: "Legal representative/shareholder proof and ownership documents (if applicable)" },
    ],
    student: [
      { zh: "在读证明 / 学生证", en: "Enrolment certificate / student ID" },
      { zh: "学校准假证明（如假期出行）", en: "School leave approval letter (if travelling during term)" },
      { zh: "成绩单或在学证明（按官方要求）", en: "Transcript or proof of study (as required)" },
      { zh: "父母/资助人关系及资金证明", en: "Parent/sponsor relationship and funding documents" },
    ],
    retired: [
      { zh: "退休证或退休证明", en: "Retirement certificate or proof of retirement" },
      { zh: "养老金流水或收入证明", en: "Pension statements or income proof" },
      { zh: "存款/银行流水", en: "Savings/bank statements" },
      { zh: "房产、家庭关系等约束力材料（如适用）", en: "Property, family ties or other ties to home (if applicable)" },
    ],
    unemployed: [
      { zh: "资金证明（本人/配偶/资助人）", en: "Proof of funds (self/spouse/sponsor)" },
      { zh: "资助人关系证明及收入证明", en: "Sponsor relationship and income proof" },
      { zh: "房产、家庭关系等约束力材料（如适用）", en: "Property, family ties or other ties to home (if applicable)" },
      { zh: "当前身份/收入来源的简短说明（如适用）", en: "Short explanation of current status/income source (if applicable)" },
    ],
  };
  const INTERVIEW_SUPPORTED = new Set(["us", "ca", "uk", "eu", "au", "nz", "jp", "kr"]);
  const PROFILE_CORE = [
    "surname", "given_name", "birth_date", "nationality", "passport_number",
    "passport_expiry_date", "email", "phone", "address", "city", "country",
    "destination", "purpose", "arrival_date", "departure_date", "stay_address",
  ];
  const INTERVIEW_TOTAL = 25;

  const qp = new URLSearchParams(location.search);
  const storedLang = localStorage.getItem(LANG_KEY);
  let lang = qp.get("lang") === "zh" || qp.get("lang") === "en"
    ? qp.get("lang")
    : storedLang === "zh" || storedLang === "en"
      ? storedLang
      : "zh";
  if (qp.get("lang") === "zh" || qp.get("lang") === "en") localStorage.setItem(LANG_KEY, lang);

  const STATUS_STAGES = {
    preparing: { zh: "准备中", en: "Preparing" },
    scheduled: { zh: "已预约/生物信息", en: "Appointment / biometrics booked" },
    submitted: { zh: "已递交/已面谈", en: "Submitted / interviewed" },
    processing: { zh: "审理中/行政审核", en: "Processing / administrative review" },
    request: { zh: "补件/补充材料", en: "Additional documents requested" },
    approved: { zh: "已获签", en: "Approved" },
    refused: { zh: "拒签", en: "Refused" },
    withdrawn: { zh: "撤回/暂缓", en: "Withdrawn / on hold" },
  };

  const LABEL = {
    title: { zh: "签证准备中心", en: "Visa preparation center" },
    disclaimer: {
      zh: "本页为本地准备进度整理工具，只读取当前浏览器已保存的记录，不上传、不改写资料；不构成法律意见、签证代办或获签保证，请以官方要求为准。",
      en: "General information and a local preparation overview only; it reads records already saved in this browser without uploading or changing them. Not legal advice, visa representation or a guarantee — follow official requirements.",
    },
    loading: { zh: "正在加载签证指南…", en: "Loading visa guides…" },
    loadError: { zh: "签证指南数据加载失败，请稍后重试。", en: "Could not load visa guide data. Please try again later." },
    destLabel: { zh: "目的地/签证指南", en: "Destination / visa guide" },
    openGuide: { zh: "打开完整指南 ↗", en: "Open the full guide ↗" },
    statusDone: { zh: "已就绪", en: "Ready" },
    statusProgress: { zh: "进行中", en: "In progress" },
    statusTodo: { zh: "未开始", en: "Not started" },
    statusTool: { zh: "工具", en: "Tool" },
    optional: { zh: "可选", en: "Optional" },
    overviewProfile: { zh: "本地资料卡", en: "Local profile" },
    overviewChecklist: { zh: "当前指南清单", en: "Current checklist" },
    overviewInterview: { zh: "面谈问答", en: "Interview prep" },
    overviewTimeline: { zh: "目标日期", en: "Target date" },
    overviewStatus: { zh: "申请状态", en: "Application status" },
    statusNotRecorded: { zh: "未记录", en: "Not recorded" },
    stepStatus: { zh: "记录申请状态与预约", en: "Track application status and bookings" },
    stepStatusDetail: { zh: "当前阶段：{stage}；下一个日期：{date}。", en: "Current stage: {stage}; next date: {date}." },
    stepStatusEmpty: { zh: "还没有申请状态记录；可记录阶段、预约、递交、补件截止和出结果日期。", en: "No application status yet; record stages, appointments, submission, deadlines and decision dates." },
    openStatus: { zh: "打开状态追踪 ↗", en: "Open status tracker ↗" },
    profileDetail: { zh: "{n} / {total} 项核心字段", en: "{n} / {total} core fields" },
    checklistDetail: { zh: "{n} / {total} 份材料已勾选", en: "{n} / {total} documents ticked" },
    checklistEmpty: { zh: "该指南暂无材料清单", en: "No document checklist" },
    interviewDetail: { zh: "已填写 {a} 题 · 已准备 {c} 题", en: "{a} answered · {c} marked ready" },
    interviewNa: { zh: "该目的地暂未覆盖", en: "Not covered for this destination" },
    timelineNotSet: { zh: "未设置", en: "Not set" },
    timelineDays: { zh: "还有 {n} 天", en: "{n} days left" },
    timelineToday: { zh: "就是今天", en: "Today" },
    timelinePast: { zh: "已过 {n} 天", en: "{n} days ago" },
    stepsTitle: { zh: "准备步骤", en: "Preparation steps" },
    progressText: { zh: "已就绪 {done} / {total} 步", en: "{done} / {total} steps ready" },
    stepProfile: { zh: "填写本地资料卡", en: "Complete the local profile" },
    stepProfileDetail: { zh: "已填 {n} / {total} 项；资料卡用于生成美/加/英/欧盟申根/澳/新/日/韩填表参考。", en: "{n} / {total} fields filled; used to generate the form reference for 8 developed destinations." },
    stepChecklist: { zh: "核对材料清单", en: "Check the document checklist" },
    stepChecklistDetail: { zh: "已勾选 {n} / {total} 份材料；清单进度只保存在本机。", en: "{n} / {total} documents ticked; progress stays on this device." },
    stepTimeline: { zh: "设置办理时间线", en: "Set the application timeline" },
    stepTimelineDetail: { zh: "目标日期 {date}，提前 {lead} 周倒推；{left}。", en: "Target date {date}, {lead} weeks lead time; {left}." },
    stepTimelineEmpty: { zh: "还没有设置目标日期；打开指南页可填写目标日期与提前周数。", en: "No target date yet; open the guide to set a target date and lead weeks." },
    stepInterview: { zh: "准备面谈/递签问答", en: "Prepare interview/submission answers" },
    stepInterviewDetail: { zh: "已填写 {a} 题、已准备 {c} 题（共 {total} 题）；可继续补充回答要点。", en: "{a} answered and {c} marked ready (of {total}); add more key points as needed." },
    stepLetters: { zh: "整理行程单/说明信/在职准假模板", en: "Draft itinerary / cover / employment letters" },
    stepLettersDetail: { zh: "已填写 {n} 项，当前模板：{type}。", en: "{n} fields filled; current template: {type}." },
    stepLettersEmpty: { zh: "还没有本地文书草稿；可按需生成行程单、说明信或在职准假证明。", en: "No local letter draft yet; generate an itinerary, cover letter or employment/leave certificate when needed." },
    stepScan: { zh: "扫描并合并材料 PDF", en: "Scan and merge document PDFs" },
    stepScanDetail: { zh: "按需打开的本地工具：选图/拍照、旋转裁边、压缩并导出多页 PDF；图片不会自动保存。", en: "Optional local tool: choose/capture images, rotate/trim/compress and export multi-page PDF; images are not saved automatically." },
    openProfile: { zh: "打开资料卡 ↗", en: "Open profile ↗" },
    openChecklist: { zh: "打开指南与清单 ↗", en: "Open guide & checklist ↗" },
    openTimeline: { zh: "设置时间线 ↗", en: "Set timeline ↗" },
    openInterview: { zh: "打开面谈问答 ↗", en: "Open interview prep ↗" },
    openLetters: { zh: "打开文书模板 ↗", en: "Open letter templates ↗" },
    openScan: { zh: "打开扫描整理 ↗", en: "Open scanner ↗" },
    nextTitle: { zh: "下一步建议", en: "Suggested next step" },
    nextAllDone: { zh: "核心准备步骤已就绪", en: "Core preparation steps are ready" },
    nextAllDoneDetail: { zh: "资料卡、材料清单、时间线和面谈准备都已有本地记录；可以继续完善文书草稿或按需扫描材料，并最终以官方清单核对。", en: "Profile, checklist, timeline and interview prep all have local records; refine letter drafts or scan documents as needed, and verify everything against the official checklist." },
    nextOpenLetters: { zh: "打开文书模板 ↗", en: "Open letter templates ↗" },
    nextOpenScan: { zh: "打开扫描整理 ↗", en: "Open scanner ↗" },
    copy: { zh: "复制准备摘要", en: "Copy summary" },
    copied: { zh: "准备摘要已复制到剪贴板。", en: "Preparation summary copied to clipboard." },
    copyFailed: { zh: "复制失败，请手动选择文本。", en: "Copy failed; select the text manually." },
    exported: { zh: "已导出准备摘要。", en: "Preparation summary exported." },
    backupExported: { zh: "已导出全部本地数据备份。", en: "Local backup exported." },
    backupReady: { zh: "已读取备份，请选择合并或覆盖导入。", en: "Backup loaded. Choose merge or replace." },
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
    summaryTitle: { zh: "签证准备中心 — 准备摘要", en: "Visa preparation center — preparation summary" },
    summaryDestination: { zh: "目的地", en: "Destination" },
    summaryProgress: { zh: "核心步骤", en: "Core steps" },
    summarySteps: { zh: "准备步骤", en: "Preparation steps" },
    summaryNext: { zh: "下一步建议", en: "Suggested next step" },
    summaryNote: { zh: "仅基于本浏览器本地记录整理，请以官方要求为准。", en: "Based only on local records in this browser; follow official requirements." },
    identityTitle: { zh: "按身份的材料补充清单", en: "Identity-specific document reminders" },
    identityIntro: { zh: "根据资料卡职业状态「{identity}」生成；可在资料卡中修改职业状态。", en: "Generated from your profile employment status \"{identity}\"; change it in the profile." },
    identityEmpty: { zh: "还没有填写资料卡职业状态；先到资料卡选择职业状态后，这里会显示对应的补充材料。", en: "No employment status in the local profile yet; choose one in the profile to see identity-specific reminders." },
    identityProgress: { zh: "已勾选 {done} / {total} 项", en: "{done} / {total} checked" },
    openIdentityProfile: { zh: "打开资料卡 ↗", en: "Open profile ↗" },
    typeItinerary: { zh: "行程单", en: "Itinerary" },
    typeCover: { zh: "说明信", en: "Cover letter" },
    typeEmployment: { zh: "在职/准假证明", en: "Employment/leave letter" },
  };

  const destSelect = document.getElementById("prepare-destination");
  const guideLink = document.getElementById("prepare-guide-link");
  const nextEl = document.getElementById("prepare-next");
  const overviewEl = document.getElementById("prepare-overview");
  const stepsEl = document.getElementById("prepare-steps");
  const progressEl = document.getElementById("prepare-progress");
  const identityIntroEl = document.getElementById("prepare-identity-intro");
  const identityListEl = document.getElementById("prepare-identity-list");
  const identityProgressEl = document.getElementById("prepare-identity-progress");
  const statusEl = document.getElementById("prepare-status");
  const printSummaryEl = document.getElementById("print-summary");
  const langButton = document.getElementById("lang");
  const disclaimerEl = document.getElementById("disclaimer");
  const backupExportBtn = document.getElementById("prepare-backup-export");
  const backupImportBtn = document.getElementById("prepare-backup-import");
  const backupFileInput = document.getElementById("prepare-backup-file");
  const backupStatusEl = document.getElementById("prepare-backup-status");
  const backupPreviewEl = document.getElementById("prepare-backup-preview");

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const L = (key) => (LABEL[key] ? LABEL[key][lang] : key);

  function readJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function savedDest() {
    const saved = readJSON(PREP_KEY, {});
    if (saved && typeof saved === "object" && typeof saved.dest === "string") return saved.dest;
    return qp.get("dest") || "us";
  }

  const state = {
    guides: [],
    loaded: false,
    dest: savedDest(),
    statusTimer: 0,
    pendingImport: null,
  };

  function saveDest() {
    try {
      localStorage.setItem(PREP_KEY, JSON.stringify({ dest: state.dest }));
    } catch {
      // Ignore storage errors.
    }
  }

  function setStatus(text, autoClear) {
    if (!statusEl) return;
    statusEl.textContent = text || "";
    clearTimeout(state.statusTimer);
    if (autoClear && text) {
      state.statusTimer = setTimeout(() => {
        if (statusEl) statusEl.textContent = "";
      }, 4500);
    }
  }

  function applyStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh]")) {
      el.textContent = lang === "zh" ? (el.dataset.zh || "") : (el.dataset.en || "");
    }
    if (disclaimerEl) disclaimerEl.textContent = L("disclaimer");
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
  }

  function guideTitle(guide) {
    return guide ? (guide[`title_${lang}`] || guide.title_zh || guide.title_en || guide.id) : "";
  }

  function currentGuide() {
    return state.guides.find((g) => g.id === state.dest) || state.guides[0] || null;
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
    for (const guide of state.guides) {
      destSelect.append(new Option(guideTitle(guide), guide.id));
    }
    if (!state.guides.some((g) => g.id === state.dest)) state.dest = state.guides[0].id;
    destSelect.value = state.dest;
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
    const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function daysBetween(from, to) {
    const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function profileStats() {
    const profile = readJSON(PROFILE_KEY, {});
    if (!profile || typeof profile !== "object") return { filled: 0, total: PROFILE_CORE.length };
    const filled = PROFILE_CORE.filter((key) => typeof profile[key] === "string" && profile[key].trim()).length;
    return { filled, total: PROFILE_CORE.length };
  }

  function checklistStats(guide) {
    const docs = guide && Array.isArray(guide.documents) ? guide.documents.length : 0;
    const raw = readJSON(`${CHECK_PREFIX}${guide ? guide.id : state.dest}`, []);
    const valid = new Set();
    if (Array.isArray(raw)) {
      for (const index of raw) {
        if (Number.isInteger(index) && index >= 0 && index < docs) valid.add(index);
      }
    }
    return { checked: valid.size, total: docs };
  }

  function timelineStats() {
    const raw = readJSON(`${TIMELINE_PREFIX}${state.dest}`, {});
    const date = raw && typeof raw.date === "string" ? raw.date : "";
    const lead = raw && Number.isFinite(Number(raw.lead)) ? Math.max(1, Math.min(52, Math.round(Number(raw.lead)))) : 12;
    const target = parseDate(date);
    if (!target) return { date: "", lead, days: null };
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return { date, lead, days: daysBetween(today, target) };
  }

  function interviewStats() {
    const raw = readJSON(INTERVIEW_KEY, {});
    if (!raw || typeof raw !== "object") return { answered: 0, checked: 0, total: INTERVIEW_TOTAL };
    const answers = raw.answers && typeof raw.answers === "object" ? raw.answers : {};
    const checkedObj = raw.checked && typeof raw.checked === "object" ? raw.checked : {};
    const answered = Object.values(answers).filter((value) => typeof value === "string" && value.trim()).length;
    const checked = Object.values(checkedObj).filter((value) => value === true).length;
    return { answered, checked, total: INTERVIEW_TOTAL };
  }

  function lettersStats() {
    const raw = readJSON(LETTERS_KEY, null);
    if (!raw || typeof raw !== "object") return { type: "itinerary", filled: 0 };
    const type = raw.letter_type === "cover" || raw.letter_type === "employment" ? raw.letter_type : "itinerary";
    const filled = Object.entries(raw).filter(([key, value]) => key !== "letter_type" && typeof value === "string" && value.trim()).length;
    return { type, filled };
  }

  function statusStats() {
    const raw = readJSON(APPSTATUS_KEY, {});
    const record = raw && typeof raw === "object" ? raw[state.dest] : null;
    if (!record || typeof record !== "object") return null;
    const stage = STATUS_STAGES[record.stage] ? record.stage : "preparing";
    const dates = ["appointment_date", "submission_date", "request_due", "decision_date"]
      .map((key) => (typeof record[key] === "string" ? record[key] : ""))
      .filter((value) => parseDate(value));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const upcoming = dates.filter((value) => value >= todayIso).sort();
    const next = upcoming.length ? upcoming[0] : (dates.sort()[dates.length - 1] || "");
    return { stage, stageLabel: STATUS_STAGES[stage][lang], next };
  }

  function identityStats() {
    const profile = readJSON(PROFILE_KEY, {});
    const id = profile && typeof profile.occupation === "string" && IDENTITY_ITEMS[profile.occupation]
      ? profile.occupation
      : "";
    const items = id ? IDENTITY_ITEMS[id] : [];
    const all = readJSON(IDENTITY_KEY, {});
    const raw = all && Array.isArray(all[id]) ? all[id] : [];
    const checked = [...new Set(raw.filter((i) => Number.isInteger(i) && i >= 0 && i < items.length))];
    return { id, items, checked };
  }

  function writeIdentityChecks(id, indices) {
    const all = readJSON(IDENTITY_KEY, {});
    const next = all && typeof all === "object" ? { ...all } : {};
    next[id] = indices;
    try {
      localStorage.setItem(IDENTITY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  }

  function renderIdentity() {
    if (!identityListEl || !identityIntroEl || !identityProgressEl) return;
    const stats = identityStats();
    identityListEl.textContent = "";
    if (!stats.id) {
      identityIntroEl.textContent = L("identityEmpty");
      identityProgressEl.textContent = "—";
      const link = node("a", "step-link", L("openIdentityProfile"));
      link.href = "form.html";
      identityListEl.append(link);
      return;
    }
    const label = IDENTITY_LABELS[stats.id][lang];
    identityIntroEl.textContent = L("identityIntro").replace("{identity}", label);
    identityProgressEl.textContent = L("identityProgress").replace("{done}", stats.checked.length).replace("{total}", stats.items.length);
    const checked = new Set(stats.checked);
    stats.items.forEach((item, index) => {
      const row = node("label", "identity-item");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = checked.has(index);
      input.addEventListener("change", () => {
        const next = new Set(identityStats().checked);
        if (input.checked) next.add(index);
        else next.delete(index);
        writeIdentityChecks(stats.id, [...next].sort((a, b) => a - b));
        renderIdentity();
        if (printSummaryEl) printSummaryEl.textContent = buildSummaryText("txt");
      });
      row.append(input, node("span", "", item[lang]));
      identityListEl.append(row);
    });
  }

  function letterTypeLabel(type) {
    if (type === "cover") return L("typeCover");
    if (type === "employment") return L("typeEmployment");
    return L("typeItinerary");
  }

  function stepStatusLabel(status) {
    if (status === "done") return L("statusDone");
    if (status === "progress") return L("statusProgress");
    if (status === "tool") return L("statusTool");
    return L("statusTodo");
  }

  function buildSteps() {
    const guide = currentGuide();
    const profile = profileStats();
    const checklist = checklistStats(guide);
    const timeline = timelineStats();
    const interview = interviewStats();
    const letters = lettersStats();
    const steps = [];

    steps.push({
      id: "profile",
      counted: true,
      title: L("stepProfile"),
      detail: L("stepProfileDetail").replace("{n}", profile.filled).replace("{total}", profile.total),
      status: profile.filled >= profile.total ? "done" : profile.filled > 0 ? "progress" : "todo",
      href: "form.html",
      link: L("openProfile"),
    });

    steps.push({
      id: "checklist",
      counted: true,
      title: L("stepChecklist"),
      detail: checklist.total ? L("stepChecklistDetail").replace("{n}", checklist.checked).replace("{total}", checklist.total) : L("checklistEmpty"),
      status: checklist.total && checklist.checked >= checklist.total ? "done" : checklist.checked > 0 ? "progress" : "todo",
      href: `index.html?guide=${encodeURIComponent(state.dest)}`,
      link: L("openChecklist"),
    });

    let timelineDetail = L("stepTimelineEmpty");
    let timelineStatus = "todo";
    if (timeline.date && timeline.days !== null) {
      let left;
      if (timeline.days > 0) left = L("timelineDays").replace("{n}", timeline.days);
      else if (timeline.days === 0) left = L("timelineToday");
      else left = L("timelinePast").replace("{n}", Math.abs(timeline.days));
      timelineDetail = L("stepTimelineDetail")
        .replace("{date}", timeline.date)
        .replace("{lead}", timeline.lead)
        .replace("{left}", left);
      timelineStatus = timeline.days >= 0 ? "done" : "progress";
    }
    steps.push({
      id: "timeline",
      counted: true,
      title: L("stepTimeline"),
      detail: timelineDetail,
      status: timelineStatus,
      href: `index.html?guide=${encodeURIComponent(state.dest)}`,
      link: L("openTimeline"),
    });

    if (INTERVIEW_SUPPORTED.has(state.dest)) {
      steps.push({
        id: "interview",
        counted: true,
        title: L("stepInterview"),
        detail: L("stepInterviewDetail")
          .replace("{a}", interview.answered)
          .replace("{c}", interview.checked)
          .replace("{total}", interview.total),
        status: interview.checked >= 5 ? "done" : interview.answered > 0 || interview.checked > 0 ? "progress" : "todo",
        href: "interview.html",
        link: L("openInterview"),
      });
    }

    const appStatus = statusStats();
    steps.push({
      id: "status",
      counted: false,
      title: L("stepStatus"),
      detail: appStatus
        ? L("stepStatusDetail").replace("{stage}", appStatus.stageLabel).replace("{date}", appStatus.next || L("timelineNotSet"))
        : L("stepStatusEmpty"),
      status: appStatus ? "done" : "todo",
      href: "status.html",
      link: L("openStatus"),
    });

    steps.push({
      id: "letters",
      counted: false,
      title: L("stepLetters"),
      detail: letters.filled ? L("stepLettersDetail").replace("{n}", letters.filled).replace("{type}", letterTypeLabel(letters.type)) : L("stepLettersEmpty"),
      status: letters.filled >= 3 ? "done" : letters.filled > 0 ? "progress" : "todo",
      href: "letters.html",
      link: L("openLetters"),
    });

    steps.push({
      id: "scan",
      counted: false,
      title: L("stepScan"),
      detail: L("stepScanDetail"),
      status: "tool",
      href: "scan.html",
      link: L("openScan"),
    });
    return steps;
  }

  function progressSummary(steps) {
    const tracked = steps.filter((step) => step.counted !== false);
    const done = tracked.filter((step) => step.status === "done").length;
    return { done, total: tracked.length, tracked };
  }

  function renderNext(steps) {
    if (!nextEl) return;
    nextEl.textContent = "";
    const summary = progressSummary(steps);
    const next = steps.find((step) => step.counted !== false && step.status !== "done")
      || steps.find((step) => step.id === "letters" && step.status !== "done")
      || steps.find((step) => step.id === "status" && step.status !== "done")
      || steps.find((step) => step.id === "scan");
    const head = node("h2", "", L("nextTitle"));
    if (summary.done >= summary.total) {
      nextEl.classList.remove("empty");
      nextEl.append(head, node("p", "next-title", L("nextAllDone")), node("p", "next-detail", L("nextAllDoneDetail")));
      const actions = node("div", "step-actions");
      const lettersLink = node("a", "official-link", L("nextOpenLetters"));
      lettersLink.href = "letters.html";
      const scanLink = node("a", "official-link", L("nextOpenScan"));
      scanLink.href = "scan.html";
      actions.append(lettersLink, scanLink);
      nextEl.append(actions);
      return;
    }
    if (!next) {
      nextEl.classList.add("empty");
      nextEl.append(head);
      return;
    }
    nextEl.classList.remove("empty");
    nextEl.append(head, node("p", "next-title", next.title), node("p", "next-detail", next.detail));
    if (next.href) {
      const link = node("a", "official-link", next.link || next.href);
      link.href = next.href;
      nextEl.append(link);
    }
  }

  function overviewCard(label, value, detail, percent) {
    const card = node("article", "overview-card");
    card.append(node("span", "ov-label", label), node("span", "ov-value", value), node("span", "ov-detail", detail));
    const bar = node("span", "ov-bar");
    const fill = node("i");
    fill.style.width = `${Math.max(0, Math.min(100, Math.round(percent || 0)))}%`;
    bar.append(fill);
    card.append(bar);
    return card;
  }

  function renderOverview() {
    if (!overviewEl) return;
    overviewEl.textContent = "";
    const guide = currentGuide();
    const profile = profileStats();
    const checklist = checklistStats(guide);
    const interview = interviewStats();
    const timeline = timelineStats();
    overviewEl.append(
      overviewCard(
        L("overviewProfile"),
        `${profile.filled} / ${profile.total}`,
        L("profileDetail").replace("{n}", profile.filled).replace("{total}", profile.total),
        profile.total ? (profile.filled / profile.total) * 100 : 0,
      ),
      overviewCard(
        L("overviewChecklist"),
        checklist.total ? `${checklist.checked} / ${checklist.total}` : "—",
        checklist.total ? L("checklistDetail").replace("{n}", checklist.checked).replace("{total}", checklist.total) : L("checklistEmpty"),
        checklist.total ? (checklist.checked / checklist.total) * 100 : 0,
      ),
    );
    if (INTERVIEW_SUPPORTED.has(state.dest)) {
      overviewEl.append(overviewCard(
        L("overviewInterview"),
        `${interview.checked} / ${interview.total}`,
        L("interviewDetail").replace("{a}", interview.answered).replace("{c}", interview.checked),
        (interview.checked / interview.total) * 100,
      ));
    } else {
      overviewEl.append(overviewCard(L("overviewInterview"), "—", L("interviewNa"), 0));
    }
    const dateValue = timeline.date || L("timelineNotSet");
    let dateDetail = timeline.date ? "" : L("timelineNotSet");
    if (timeline.date && timeline.days !== null) {
      if (timeline.days > 0) dateDetail = L("timelineDays").replace("{n}", timeline.days);
      else if (timeline.days === 0) dateDetail = L("timelineToday");
      else dateDetail = L("timelinePast").replace("{n}", Math.abs(timeline.days));
    }
    overviewEl.append(overviewCard(L("overviewTimeline"), dateValue, dateDetail, timeline.date && timeline.days !== null && timeline.days >= 0 ? 100 : 0));
    const appStatus = statusStats();
    overviewEl.append(overviewCard(
      L("overviewStatus"),
      appStatus ? appStatus.stageLabel : "—",
      appStatus ? (appStatus.next || L("timelineNotSet")) : L("statusNotRecorded"),
      appStatus ? 100 : 0,
    ));
  }

  function renderSteps(steps) {
    if (!stepsEl) return;
    stepsEl.textContent = "";
    for (const step of steps) {
      const card = node("article", `step-card ${step.status}`);
      const top = node("div", "step-top");
      top.append(node("h3", "step-title", step.title));
      const badges = node("div", "step-actions");
      badges.append(node("span", `step-badge ${step.status}`, stepStatusLabel(step.status)));
      if (step.counted === false && step.status !== "tool") badges.append(node("span", "step-optional", L("optional")));
      top.append(badges);
      const actions = node("div", "step-actions");
      if (step.href) {
        const link = node("a", "step-link", step.link || step.href);
        link.href = step.href;
        actions.append(link);
      }
      card.append(top, node("p", "step-detail", step.detail), actions);
      stepsEl.append(card);
    }
  }

  function buildSummaryText(style) {
    const guide = currentGuide();
    const steps = buildSteps();
    const summary = progressSummary(steps);
    const lines = [];
    if (style === "md") {
      lines.push(`# ${L("summaryTitle")}`, "", `- **${L("summaryDestination")}**: ${guideTitle(guide)}`, `- **${L("summaryProgress")}**: ${summary.done} / ${summary.total}`, "");
      lines.push(`## ${L("summarySteps")}`);
      for (const step of steps) {
        lines.push(`- **${step.title}** [${stepStatusLabel(step.status)}${step.counted === false ? ` · ${L("optional")}` : ""}]: ${step.detail}`);
      }
    } else {
      lines.push(L("summaryTitle"), `${L("summaryDestination")}: ${guideTitle(guide)}`, `${L("summaryProgress")}: ${summary.done} / ${summary.total}`, "", L("summarySteps"));
      for (const step of steps) {
        lines.push(`- ${step.title} [${stepStatusLabel(step.status)}${step.counted === false ? ` · ${L("optional")}` : ""}]: ${step.detail}`);
      }
    }
    const next = steps.find((step) => step.counted !== false && step.status !== "done");
    lines.push("", style === "md" ? `## ${L("summaryNext")}` : L("summaryNext"));
    lines.push(next ? `${next.title} — ${next.detail}` : L("nextAllDoneDetail"));
    const identity = identityStats();
    if (identity.id && identity.items.length) {
      const checkSet = new Set(identity.checked);
      lines.push("", style === "md" ? `## ${L("identityTitle")}` : L("identityTitle"), `${L("identityIntro").replace("{identity}", IDENTITY_LABELS[identity.id][lang])}`);
      identity.items.forEach((item, index) => lines.push(`- [${checkSet.has(index) ? "x" : " "}] ${item[lang]}`));
    }
    lines.push("", L("summaryNote"));
    return lines.join("\n");
  }

  function renderAll() {
    const guide = currentGuide();
    if (guideLink) {
      guideLink.textContent = L("openGuide");
      guideLink.href = `index.html?guide=${encodeURIComponent(state.dest)}`;
    }
    const steps = buildSteps();
    const summary = progressSummary(steps);
    if (progressEl) progressEl.textContent = L("progressText").replace("{done}", summary.done).replace("{total}", summary.total);
    renderNext(steps);
    renderOverview();
    renderSteps(steps);
    renderIdentity();
    if (printSummaryEl) printSummaryEl.textContent = buildSummaryText("txt");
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
    const done = () => setStatus(L("copied"), true);
    const fail = () => setStatus(L("copyFailed"), true);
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
    if (style === "md") downloadFile("visa-prep-summary.md", `${buildSummaryText("md")}\n`, "text/markdown;charset=utf-8");
    else downloadFile("visa-prep-summary.txt", `${buildSummaryText("txt")}\n`, "text/plain;charset=utf-8");
    setStatus(L("exported"), true);
  }

  function setBackupStatus(text) {
    if (backupStatusEl) backupStatusEl.textContent = text || "";
  }

  function exportBackup() {
    if (!window.TWIFABackup) {
      setBackupStatus(L("backupInvalid"));
      return;
    }
    const data = window.TWIFABackup.collect();
    const today = new Date().toISOString().slice(0, 10);
    downloadFile(
      `twifa-local-backup-${today}.json`,
      `${JSON.stringify(data, null, 2)}\n`,
      "application/json;charset=utf-8",
    );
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
    backupPreviewEl.append(node("p", "", message));
    const actions = node("div", "backup-actions");
    const merge = node("button", "prepare-btn", L("backupMerge"));
    merge.type = "button";
    merge.addEventListener("click", () => applyPendingImport("merge"));
    const replace = node("button", "prepare-btn", L("backupReplace"));
    replace.type = "button";
    replace.addEventListener("click", () => applyPendingImport("replace"));
    const cancel = node("button", "prepare-btn", L("backupCancel"));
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
      renderBackupPreview();
      setBackupStatus(L(mode === "merge" ? "backupMerged" : "backupReplaced"));
      renderAll();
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
    renderAll();
  }

  if (destSelect) {
    destSelect.addEventListener("change", () => {
      state.dest = destSelect.value;
      saveDest();
      renderAll();
    });
  }
  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  const copyBtn = document.getElementById("prepare-copy");
  const exportTxtBtn = document.getElementById("prepare-export-txt");
  const exportMdBtn = document.getElementById("prepare-export-md");
  const printBtn = document.getElementById("prepare-print");
  if (copyBtn) copyBtn.addEventListener("click", () => copyText(buildSummaryText("txt")));
  if (exportTxtBtn) exportTxtBtn.addEventListener("click", () => exportSummary("txt"));
  if (exportMdBtn) exportMdBtn.addEventListener("click", () => exportSummary("md"));
  if (printBtn) printBtn.addEventListener("click", () => window.print());
  if (backupExportBtn) backupExportBtn.addEventListener("click", exportBackup);
  if (backupImportBtn && backupFileInput) {
    backupImportBtn.addEventListener("click", () => backupFileInput.click());
    backupFileInput.addEventListener("change", () => {
      const file = backupFileInput.files && backupFileInput.files[0];
      backupFileInput.value = "";
      if (file) handleBackupFile(file);
    });
  }

  applyStatic();
  setStatus(L("loading"), false);
  fetch("data/guides.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      state.guides = Array.isArray(data.guides) ? data.guides : [];
      state.loaded = true;
      if (!state.guides.some((g) => g.id === state.dest)) state.dest = state.guides[0] ? state.guides[0].id : "us";
      setStatus("", false);
      applyStatic();
      populateDestinations();
      renderAll();
    })
    .catch(() => {
      setStatus(L("loadError"), false);
      populateDestinations();
      renderAll();
    });
})();

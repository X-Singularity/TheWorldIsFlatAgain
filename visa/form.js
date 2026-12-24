// Local-only visa profile card, form reference and consistency check.
// Nothing leaves this browser; details stay in localStorage.
(() => {
  "use strict";

  const LANG_KEY = "usaciv.lang";
  const PROFILE_KEY = "twifa.profile.v1";
  const qp = new URLSearchParams(location.search);
  const storedLang = localStorage.getItem(LANG_KEY);
  let lang = qp.get("lang") === "zh" || qp.get("lang") === "en"
    ? qp.get("lang")
    : storedLang === "zh" || storedLang === "en"
      ? storedLang
      : "zh";
  if (qp.get("lang") === "zh" || qp.get("lang") === "en") localStorage.setItem(LANG_KEY, lang);

  const LABEL = {
    disclaimer: {
      zh: "本页为公开信息整理与本地填表参考，不是法律意见、签证代办或获签保证；字段、规则和表格以目的地使领馆及官方签证网站为准。",
      en: "General information and a local form reference only; not legal advice, visa representation or a guarantee. Field names, rules and forms follow the destination mission and official visa site.",
    },
    checksTitle: { zh: "一致性自查", en: "Consistency check" },
    referenceBadge: { zh: "填写参考", en: "Form reference" },
    missing: { zh: "待填写", en: "To fill in" },
    copy: { zh: "复制", en: "Copy" },
    openGuide: { zh: "打开对应签证指南", en: "Open the matching visa guide" },
    referenceNote: {
      zh: "以上为常见字段整理，不代表官方表格的全部字段、顺序或要求；请逐项对照官方页面填写，不要提交虚假或不一致信息。",
      en: "These are common fields for preparation, not every official field, order or requirement; compare each item with the official form and never submit false or inconsistent information.",
    },
    missingFields: { zh: "待补充核心字段：", en: "Core fields still missing: " },
    invalidBirth: { zh: "出生日期无效或晚于今天。", en: "Date of birth is invalid or in the future." },
    birthTooOld: { zh: "出生日期看起来不合理，请核对。", en: "Date of birth looks unusual; please check." },
    passportIssueAfterExpiry: { zh: "护照签发日期不应晚于或等于有效期截止日期。", en: "Passport issue date should not be on or after the expiry date." },
    passportExpiredBeforeTrip: { zh: "护照有效期早于或等于计划出行/离境日期，请先核对护照。", en: "Passport expiry is on or before the planned travel/departure date; check your passport first." },
    passportSixMonths: { zh: "护照有效期不足计划离境后 6 个月，许多目的地建议至少预留 6 个月（以官方为准）。", en: "Passport validity is less than 6 months after the planned departure; many destinations recommend at least 6 months (confirm official rules)." },
    departureBeforeArrival: { zh: "计划离境日期早于计划抵达日期。", en: "Planned departure date is before the planned arrival date." },
    emailFormat: { zh: "邮箱格式看起来不完整。", en: "Email address looks incomplete." },
    phoneFormat: { zh: "电话号码位数看起来不足，请核对国家区号。", en: "Phone number looks too short; check the country code." },
    employerMissing: { zh: "职业状态为在职/自雇，但未填写雇主/公司名称。", en: "Employment status is employed/self-employed but the employer/company is empty." },
    schoolMissing: { zh: "职业状态为学生，但未填写学校名称。", en: "Employment status is student but the school name is empty." },
    payerNameMissing: { zh: "费用承担者不是本人，但未填写承担者姓名。", en: "The payer is not yourself, but the payer's name is empty." },
    checksOk: { zh: "未发现明显的字段一致性问题；仍请逐项核对护照、官方表格和材料。", en: "No obvious consistency issues found; still verify each item against your passport and the official form." },
    coreFilled: { zh: "核心字段已填", en: "core fields filled" },
    referenceTitle: { zh: "本地资料卡与填表参考", en: "Local profile and form reference" },
    copied: { zh: "已复制到剪贴板。", en: "Copied to clipboard." },
    copyFailed: { zh: "复制失败，请手动选择文本。", en: "Copy failed; select the text manually." },
    savedLocal: { zh: "已自动保存在本浏览器。", en: "Auto-saved in this browser." },
    storageUnavailable: { zh: "浏览器本地存储不可用；当前内容仅在本次打开有效。", en: "Browser storage is unavailable; details only last for this page open." },
    exportedJson: { zh: "已导出本地 JSON。", en: "Local JSON exported." },
    exportedText: { zh: "已导出填表参考文件。", en: "Form reference file exported." },
    importedJson: { zh: "已导入本地 JSON 资料。", en: "Local JSON profile imported." },
    importFailed: { zh: "导入失败：请选择由本页导出的 JSON 文件。", en: "Import failed: choose a JSON file exported by this page." },
    cleared: { zh: "已清空本浏览器中的资料卡。", en: "Cleared the profile in this browser." },
    clearConfirm: { zh: "确定清空本浏览器中保存的资料卡吗？此操作不可撤销。", en: "Clear the profile saved in this browser? This cannot be undone." },
    checkNote: { zh: "自查只基于你填写的内容，不验证护照或官方记录；请以官方要求为准。", en: "This check only uses what you entered and does not verify your passport or official records; follow official requirements." },
    savedFieldCopied: { zh: "已复制该字段。", en: "Field copied." },
  };

  const DESTINATIONS = [
    { id: "us", label: { zh: "美国（DS-160 参考）", en: "United States (DS-160 reference)" }, note: { zh: "对应 DS-160 常见字段的整理参考；实际字段、顺序与保存方式以 CEAC 页面为准。", en: "Preparation reference for common DS-160 fields; actual fields, order and saving follow the CEAC site." } },
    { id: "ca", label: { zh: "加拿大（IRCC 参考）", en: "Canada (IRCC reference)" }, note: { zh: "对应 IRCC 访客/学习/工作申请常见字段参考；以 IRCC 在线账户实际表格为准。", en: "Preparation reference for common IRCC visitor/study/work fields; follow the actual form in your IRCC account." } },
    { id: "uk", label: { zh: "英国（GOV.UK 参考）", en: "United Kingdom (GOV.UK reference)" }, note: { zh: "对应英国访客/学生/工作在线申请常见字段参考；以 GOV.UK 实际表格为准。", en: "Preparation reference for common UK visitor/student/work online application fields; follow the actual GOV.UK form." } },
    { id: "eu", label: { zh: "欧盟申根（短期签证参考）", en: "EU Schengen (short-stay reference)" }, note: { zh: "对应申根短期签证申请表常见字段参考；主要目的地与领区规则见签证指南。", en: "Preparation reference for common Schengen short-stay form fields; see the guide for main-destination and district rules." } },
    { id: "au", label: { zh: "澳大利亚（ImmiAccount 参考）", en: "Australia (ImmiAccount reference)" }, note: { zh: "对应 ImmiAccount 访客/学生/工作申请常见字段参考；以官方子类表格为准。", en: "Preparation reference for common ImmiAccount visitor/student/work fields; follow the official subclass form." } },
    { id: "nz", label: { zh: "新西兰（INZ 参考）", en: "New Zealand (INZ reference)" }, note: { zh: "对应 Immigration New Zealand 在线申请常见字段参考；以官方实际表格为准。", en: "Preparation reference for common Immigration New Zealand online fields; follow the actual official form." } },
    { id: "jp", label: { zh: "日本（签证申请表参考）", en: "Japan (visa application reference)" }, note: { zh: "对应日本短期/长期签证申请常见字段参考；以使领馆/COE 实际表格为准。", en: "Preparation reference for common Japanese short/long-stay visa fields; follow the mission/COE form." } },
    { id: "kr", label: { zh: "韩国（签证申请表参考）", en: "South Korea (visa application reference)" }, note: { zh: "对应韩国签证申请表常见字段参考；以使领馆/签证申请中心实际表格为准。", en: "Preparation reference for common Korean visa application fields; follow the mission/visa-centre form." } },
  ];

  const OPTIONS = {
    gender: [
      { value: "male", label: { zh: "男", en: "Male" } },
      { value: "female", label: { zh: "女", en: "Female" } },
      { value: "other", label: { zh: "其他", en: "Other" } },
    ],
    occupation: [
      { value: "employee", label: { zh: "在职受雇", en: "Employed" } },
      { value: "self_employed", label: { zh: "自雇/企业主", en: "Self-employed / business owner" } },
      { value: "student", label: { zh: "在读学生", en: "Student" } },
      { value: "retired", label: { zh: "退休", en: "Retired" } },
      { value: "unemployed", label: { zh: "无业/其他", en: "Unemployed / other" } },
    ],
    purpose: [
      { value: "visit", label: { zh: "旅游/访问", en: "Tourism / visit" } },
      { value: "study", label: { zh: "留学", en: "Study" } },
      { value: "work", label: { zh: "工作", en: "Work" } },
      { value: "family", label: { zh: "家庭/探亲", en: "Family / visiting relatives" } },
    ],
    payer: [
      { value: "self", label: { zh: "本人", en: "Self" } },
      { value: "parents", label: { zh: "父母", en: "Parents" } },
      { value: "relative", label: { zh: "其他亲属", en: "Other relative" } },
      { value: "employer", label: { zh: "雇主/公司", en: "Employer / company" } },
      { value: "other", label: { zh: "其他", en: "Other" } },
    ],
    destination: DESTINATIONS.map((d) => ({ value: d.id, label: d.label })),
  };

  const FIELDS = {
    surname: { label: { zh: "英文姓（与护照一致）", en: "Surname (as passport)" }, type: "text" },
    given_name: { label: { zh: "英文名（与护照一致）", en: "Given names (as passport)" }, type: "text" },
    name_zh: { label: { zh: "中文姓名", en: "Full name in Chinese" }, type: "text" },
    gender: { label: { zh: "性别", en: "Gender" }, type: "select", options: "gender" },
    birth_date: { label: { zh: "出生日期", en: "Date of birth" }, type: "date" },
    nationality: { label: { zh: "国籍", en: "Nationality" }, type: "text", placeholder: "China" },
    birth_place: { label: { zh: "出生地（城市/省/国家）", en: "Place of birth (city/province/country)" }, type: "text" },
    passport_number: { label: { zh: "护照号", en: "Passport number" }, type: "text" },
    passport_issue_date: { label: { zh: "护照签发日期", en: "Passport issue date" }, type: "date" },
    passport_expiry_date: { label: { zh: "护照有效期至", en: "Passport expiry date" }, type: "date" },
    passport_issue_place: { label: { zh: "签发地点/机关", en: "Place/authority of issue" }, type: "text" },
    email: { label: { zh: "邮箱", en: "Email" }, type: "email" },
    phone: { label: { zh: "手机/联系电话", en: "Phone" }, type: "tel" },
    address: { label: { zh: "家庭住址", en: "Home address" }, type: "text", wide: true },
    city: { label: { zh: "城市", en: "City" }, type: "text" },
    postal_code: { label: { zh: "邮编", en: "Postal code" }, type: "text" },
    country: { label: { zh: "居住国家/地区", en: "Country/region of residence" }, type: "text" },
    occupation: { label: { zh: "职业状态", en: "Employment status" }, type: "select", options: "occupation" },
    employer_or_school: { label: { zh: "雇主/学校名称", en: "Employer / school name" }, type: "text", wide: true },
    job_title: { label: { zh: "职位/专业", en: "Job title / major" }, type: "text" },
    monthly_income: { label: { zh: "月收入（可选）", en: "Monthly income (optional)" }, type: "text" },
    employer_address: { label: { zh: "雇主/学校地址", en: "Employer / school address" }, type: "text", wide: true },
    destination: { label: { zh: "目的地/申请国家", en: "Destination / applying to" }, type: "select", options: "destination" },
    purpose: { label: { zh: "出行目的", en: "Purpose of travel" }, type: "select", options: "purpose" },
    arrival_date: { label: { zh: "计划抵达日期", en: "Planned arrival date" }, type: "date" },
    departure_date: { label: { zh: "计划离境日期", en: "Planned departure date" }, type: "date" },
    stay_address: { label: { zh: "停留地址/酒店", en: "Address/hotel during stay" }, type: "text", wide: true },
    invitee_contact: { label: { zh: "邀请人/接待方/联系人", en: "Inviter / host / contact" }, type: "text", wide: true },
    payer: { label: { zh: "费用承担者", en: "Who pays" }, type: "select", options: "payer" },
    payer_name: { label: { zh: "费用承担者姓名/公司", en: "Payer name / company" }, type: "text" },
    payer_relation: { label: { zh: "与费用承担者关系", en: "Relationship to payer" }, type: "text" },
  };

  const GROUPS = [
    { title: { zh: "基本信息", en: "Personal details" }, fields: ["surname", "given_name", "name_zh", "gender", "birth_date", "nationality", "birth_place"] },
    { title: { zh: "护照", en: "Passport" }, fields: ["passport_number", "passport_issue_date", "passport_expiry_date", "passport_issue_place"] },
    { title: { zh: "联系方式", en: "Contact" }, fields: ["email", "phone", "address", "city", "postal_code", "country"] },
    { title: { zh: "工作/学业", en: "Work / study" }, fields: ["occupation", "employer_or_school", "job_title", "monthly_income", "employer_address"] },
    { title: { zh: "行程与费用", en: "Trip and funding" }, fields: ["destination", "purpose", "arrival_date", "departure_date", "stay_address", "invitee_contact", "payer", "payer_name", "payer_relation"] },
  ];

  const SECTIONS = [
    { title: { zh: "个人信息", en: "Personal details" }, fields: ["surname", "given_name", "name_zh", "gender", "birth_date", "nationality", "birth_place"] },
    { title: { zh: "护照信息", en: "Passport details" }, fields: ["passport_number", "passport_issue_date", "passport_expiry_date", "passport_issue_place"] },
    { title: { zh: "联系方式", en: "Contact details" }, fields: ["email", "phone", "address", "city", "postal_code", "country"] },
    { title: { zh: "工作/学业", en: "Work / study" }, fields: ["occupation", "employer_or_school", "job_title", "monthly_income", "employer_address"] },
    { title: { zh: "行程与费用", en: "Trip and funding" }, fields: ["destination", "purpose", "arrival_date", "departure_date", "stay_address", "invitee_contact", "payer", "payer_name", "payer_relation"] },
  ];

  const CORE_FIELDS = ["surname", "given_name", "birth_date", "nationality", "passport_number", "passport_expiry_date", "email", "phone", "address", "city", "country", "destination", "purpose", "arrival_date", "departure_date", "stay_address"];

  const langButton = document.getElementById("lang");
  const fieldsEl = document.getElementById("profile-fields");
  const checksEl = document.getElementById("profile-checks");
  const referenceEl = document.getElementById("reference");
  const printSummaryEl = document.getElementById("print-summary");
  const statusEl = document.getElementById("profile-status");
  const formEl = document.getElementById("profile-form");
  const fileInput = document.getElementById("profile-file");

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const L = (key) => (LABEL[key] ? LABEL[key][lang] : key);
  const pickLabel = (obj) => (obj ? (obj[lang] || obj.zh || obj.en || "") : "");

  function defaultProfile() {
    const out = {};
    for (const key of Object.keys(FIELDS)) out[key] = "";
    out.destination = "us";
    out.purpose = "visit";
    out.payer = "self";
    return out;
  }

  function validValue(key, value) {
    const field = FIELDS[key];
    if (!field || typeof value !== "string") return false;
    const opts = field.options ? OPTIONS[field.options] : null;
    if (opts) return value === "" || opts.some((o) => o.value === value);
    return true;
  }

  function readProfile() {
    const base = defaultProfile();
    try {
      const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
      if (!raw || typeof raw !== "object") return base;
      for (const key of Object.keys(FIELDS)) {
        if (typeof raw[key] === "string" && validValue(key, raw[key])) base[key] = raw[key];
      }
    } catch {
      // Ignore malformed local data.
    }
    return base;
  }

  function writeProfile() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
      return true;
    } catch {
      return false;
    }
  }

  const state = { profile: readProfile(), statusTimer: 0 };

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
    const disclaimerEl = document.getElementById("disclaimer");
    if (disclaimerEl) disclaimerEl.textContent = L("disclaimer");
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
  }

  function renderFields() {
    fieldsEl.textContent = "";
    for (const group of GROUPS) {
      const groupEl = node("div", "field-group");
      groupEl.append(node("h3", "", pickLabel(group.title)));
      const grid = node("div", "field-grid");
      for (const key of group.fields) {
        const field = FIELDS[key];
        const wrap = node("div", field.wide ? "field field-wide" : "field");
        const label = node("label", "", pickLabel(field.label));
        label.htmlFor = `profile-${key}`;
        let control;
        if (field.type === "select") {
          control = document.createElement("select");
          control.append(new Option(lang === "zh" ? "请选择" : "Select", ""));
          for (const opt of OPTIONS[field.options] || []) {
            control.append(new Option(pickLabel(opt.label), opt.value));
          }
        } else {
          control = document.createElement("input");
          control.type = field.type || "text";
          if (field.placeholder) control.placeholder = field.placeholder;
        }
        control.id = `profile-${key}`;
        control.name = key;
        control.value = state.profile[key] || "";
        control.addEventListener("input", () => updateField(key, control.value));
        control.addEventListener("change", () => updateField(key, control.value));
        wrap.append(label, control);
        grid.append(wrap);
      }
      groupEl.append(grid);
      fieldsEl.append(groupEl);
    }
  }

  function updateField(key, value) {
    state.profile[key] = String(value || "");
    const saved = writeProfile();
    setStatus(saved ? L("savedLocal") : L("storageUnavailable"), false);
    renderOutputs();
  }

  function fieldLabel(key) {
    return FIELDS[key] ? pickLabel(FIELDS[key].label) : key;
  }

  function displayValue(key) {
    const raw = String(state.profile[key] || "").trim();
    if (!raw) return L("missing");
    const field = FIELDS[key];
    if (field && field.options) {
      const opt = (OPTIONS[field.options] || []).find((item) => item.value === raw);
      if (opt) return pickLabel(opt.label);
    }
    return raw;
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function checkProfile(profile) {
    const items = [];
    const missing = CORE_FIELDS.filter((key) => !String(profile[key] || "").trim());
    const filled = CORE_FIELDS.length - missing.length;
    if (missing.length) {
      items.push({ level: "warn", text: `${L("missingFields")}${missing.map(fieldLabel).join(lang === "zh" ? "、" : ", ")}` });
    }
    const birth = parseDate(profile.birth_date);
    if (profile.birth_date && !birth) items.push({ level: "error", text: L("invalidBirth") });
    if (birth) {
      const now = new Date();
      if (birth > now) items.push({ level: "error", text: L("invalidBirth") });
      else if (now.getFullYear() - birth.getFullYear() > 120) items.push({ level: "warn", text: L("birthTooOld") });
    }
    const issue = parseDate(profile.passport_issue_date);
    const expiry = parseDate(profile.passport_expiry_date);
    const arrival = parseDate(profile.arrival_date);
    const departure = parseDate(profile.departure_date);
    if (issue && expiry && issue >= expiry) items.push({ level: "error", text: L("passportIssueAfterExpiry") });
    if (expiry) {
      const reference = departure || arrival || new Date();
      if (expiry <= reference) {
        items.push({ level: "error", text: L("passportExpiredBeforeTrip") });
      } else {
        const sixMonths = new Date(reference.getTime());
        sixMonths.setMonth(sixMonths.getMonth() + 6);
        if (expiry < sixMonths) items.push({ level: "warn", text: L("passportSixMonths") });
      }
    }
    if (arrival && departure && departure < arrival) items.push({ level: "error", text: L("departureBeforeArrival") });
    if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) items.push({ level: "warn", text: L("emailFormat") });
    if (profile.phone && profile.phone.replace(/\D/g, "").length < 6) items.push({ level: "warn", text: L("phoneFormat") });
    if ((profile.occupation === "employee" || profile.occupation === "self_employed") && !profile.employer_or_school.trim()) {
      items.push({ level: "warn", text: L("employerMissing") });
    }
    if (profile.occupation === "student" && !profile.employer_or_school.trim()) {
      items.push({ level: "warn", text: L("schoolMissing") });
    }
    if (profile.payer && profile.payer !== "self" && !profile.payer_name.trim()) {
      items.push({ level: "warn", text: L("payerNameMissing") });
    }
    if (!items.length) items.push({ level: "good", text: L("checksOk") });
    return { filled, total: CORE_FIELDS.length, items };
  }

  function templateFor(profile) {
    const found = DESTINATIONS.find((d) => d.id === profile.destination);
    return found || DESTINATIONS[0];
  }

  function renderChecks() {
    if (!checksEl) return;
    checksEl.textContent = "";
    const result = checkProfile(state.profile);
    const head = node("div", "result-head");
    head.append(
      node("h2", "", L("checksTitle")),
      node("span", `badge ${result.items.some((i) => i.level === "error") ? "bad" : result.items.some((i) => i.level === "warn") ? "warn" : "good"}`, `${result.filled} / ${result.total}`),
    );
    checksEl.append(head);
    const meter = node("div", "meter");
    const bar = node("div", "meter-bar");
    const fill = node("i");
    fill.style.width = `${Math.round((result.filled / result.total) * 100)}%`;
    bar.append(fill);
    meter.append(node("span", "", `${result.filled} / ${result.total} ${L("coreFilled")}`), bar);
    checksEl.append(meter);
    const list = node("ul", "check-list");
    for (const item of result.items) {
      list.append(node("li", item.level, item.text));
    }
    checksEl.append(list);
    checksEl.append(node("p", "ref-note", L("checkNote")));
  }

  function renderReference() {
    if (!referenceEl) return;
    referenceEl.textContent = "";
    const tpl = templateFor(state.profile);
    const card = node("article", "result-card reference-card");
    const head = node("div", "result-head");
    head.append(node("h2", "", pickLabel(tpl.label)), node("span", "badge", L("referenceBadge")));
    card.append(head, node("p", "summary", pickLabel(tpl.note)));
    for (const section of SECTIONS) {
      card.append(node("h3", "", pickLabel(section.title)));
      const table = node("table", "ref-table");
      const tbody = document.createElement("tbody");
      for (const key of section.fields) {
        const raw = String(state.profile[key] || "").trim();
        const tr = document.createElement("tr");
        tr.append(node("td", "ref-label", fieldLabel(key)));
        const tdValue = node("td", raw ? "ref-value" : "ref-value missing", displayValue(key));
        if (raw) {
          const copyBtn = node("button", "ref-copy", L("copy"));
          copyBtn.type = "button";
          copyBtn.addEventListener("click", () => copyText(raw, L("savedFieldCopied")));
          tdValue.append(copyBtn);
        }
        tr.append(tdValue);
        tbody.append(tr);
      }
      table.append(tbody);
      card.append(table);
    }
    card.append(node("p", "ref-note", L("referenceNote")));
    const actions = node("div", "ref-actions");
    const guide = node("a", "official-link", L("openGuide"));
    guide.href = `index.html?guide=${encodeURIComponent(state.profile.destination || "us")}${lang === "en" ? "&lang=en" : ""}`;
    actions.append(guide);
    card.append(actions);
    referenceEl.append(card);
  }

  function buildReferenceText(style) {
    const tpl = templateFor(state.profile);
    const lines = [];
    if (style === "md") {
      lines.push(`# ${L("referenceTitle")} — ${pickLabel(tpl.label)}`, "", pickLabel(tpl.note), "");
    } else {
      lines.push(`${L("referenceTitle")} — ${pickLabel(tpl.label)}`, pickLabel(tpl.note), "");
    }
    for (const section of SECTIONS) {
      lines.push(style === "md" ? `## ${pickLabel(section.title)}` : `[${pickLabel(section.title)}]`);
      for (const key of section.fields) {
        const value = displayValue(key);
        lines.push(style === "md" ? `- **${fieldLabel(key)}**: ${value}` : `${fieldLabel(key)}: ${value}`);
      }
      lines.push("");
    }
    const checks = checkProfile(state.profile);
    lines.push(style === "md" ? `## ${L("checksTitle")}` : `[${L("checksTitle")}]`);
    lines.push(`${checks.filled} / ${checks.total} ${L("coreFilled")}`);
    for (const item of checks.items) lines.push(style === "md" ? `- ${item.text}` : `- ${item.text}`);
    return lines.join("\n");
  }

  function updatePrintSummary() {
    if (printSummaryEl) printSummaryEl.textContent = buildReferenceText("txt");
  }

  function renderOutputs() {
    renderChecks();
    renderReference();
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

  function copyText(text, okMessage) {
    const done = () => setStatus(okMessage || L("copied"), true);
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
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportReference(style) {
    const base = `visa-form-reference-${state.profile.destination || "us"}`;
    if (style === "md") downloadFile(`${base}.md`, `${buildReferenceText("md")}\n`, "text/markdown;charset=utf-8");
    else downloadFile(`${base}.txt`, `${buildReferenceText("txt")}\n`, "text/plain;charset=utf-8");
    setStatus(L("exportedText"), true);
  }

  function exportProfileJson() {
    const payload = { format: "twifa-local-profile", version: 1, profile: { ...state.profile } };
    downloadFile("visa-profile-local.json", `${JSON.stringify(payload, null, 2)}\n`, "application/json;charset=utf-8");
    setStatus(L("exportedJson"), true);
  }

  function importProfileText(text) {
    try {
      const parsed = JSON.parse(text);
      const source = parsed && typeof parsed === "object" && parsed.profile && typeof parsed.profile === "object" ? parsed.profile : parsed;
      if (!source || typeof source !== "object") throw new Error("bad profile");
      const next = defaultProfile();
      for (const key of Object.keys(FIELDS)) {
        if (typeof source[key] === "string" && validValue(key, source[key])) next[key] = source[key];
      }
      state.profile = next;
      writeProfile();
      renderFields();
      renderOutputs();
      setStatus(L("importedJson"), true);
    } catch {
      setStatus(L("importFailed"), true);
    }
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importProfileText(String(reader.result || ""));
    reader.onerror = () => setStatus(L("importFailed"), true);
    reader.readAsText(file);
  }

  function clearProfile() {
    if (!window.confirm(L("clearConfirm"))) return;
    try {
      localStorage.removeItem(PROFILE_KEY);
    } catch {
      // Ignore storage errors.
    }
    state.profile = defaultProfile();
    renderFields();
    renderOutputs();
    setStatus(L("cleared"), true);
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
    renderFields();
    renderOutputs();
  }

  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  if (formEl) formEl.addEventListener("submit", (event) => event.preventDefault());
  const buttons = {
    "profile-copy": () => copyText(buildReferenceText("txt"), L("copied")),
    "profile-export-txt": () => exportReference("txt"),
    "profile-export-md": () => exportReference("md"),
    "profile-print": () => window.print(),
    "profile-export-json": exportProfileJson,
    "profile-import": () => { if (fileInput) fileInput.click(); },
    "profile-clear": clearProfile,
  };
  for (const [id, handler] of Object.entries(buttons)) {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", handler);
  }
  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      handleImportFile(file);
      fileInput.value = "";
    });
  }

  applyStatic();
  renderFields();
  renderOutputs();
})();

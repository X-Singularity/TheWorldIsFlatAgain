// Local-only visa profile card, form reference and consistency check.
// Nothing leaves this browser; details stay in localStorage.
(() => {
  "use strict";

  const LANG_KEY = "usaciv.lang";
  const PROFILE_KEY = "twifa.profile.v1";
  const FAMILY_KEY = "twifa.family.v1";
  const FAMILY_FIELDS = [
    { key: "relation", label: { zh: "关系", en: "Relationship" }, type: "select", options: "relation" },
    { key: "surname", label: { zh: "英文姓（护照）", en: "Surname (passport)" }, type: "text" },
    { key: "given_name", label: { zh: "英文名（护照）", en: "Given names (passport)" }, type: "text" },
    { key: "name_zh", label: { zh: "中文姓名", en: "Chinese name" }, type: "text" },
    { key: "birth_date", label: { zh: "出生日期", en: "Date of birth" }, type: "date" },
    { key: "nationality", label: { zh: "国籍", en: "Nationality" }, type: "text" },
    { key: "passport_number", label: { zh: "护照号", en: "Passport number" }, type: "text" },
    { key: "passport_expiry_date", label: { zh: "护照有效期至", en: "Passport expiry" }, type: "date" },
  ];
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
    mrzNeedInput: { zh: "请先粘贴两行护照机读区。", en: "Paste the two passport MRZ lines first." },
    mrzInvalidFormat: { zh: "格式不正确：当前仅支持护照 TD3 两行、每行 44 字符的机读区。", en: "Invalid format: only passport TD3 MRZ with two 44-character lines is supported." },
    mrzChecksumFail: { zh: "校验位验证未通过，请核对机读区是否完整、抄写正确。", en: "Check-digit validation failed; verify the MRZ is complete and accurate." },
    mrzParsed: { zh: "MRZ 解析成功；请核对预览后点击「写入资料卡」。", en: "MRZ parsed; check the preview and click “Apply to profile”." },
    mrzApplied: { zh: "已把 MRZ 解析结果写入本地资料卡。", en: "MRZ details applied to the local profile." },
    mrzCleared: { zh: "已清空 MRZ 输入与预览。", en: "MRZ input and preview cleared." },
    mrzPreviewTitle: { zh: "解析预览", en: "Parsed preview" },
    mrzChecksTitle: { zh: "校验位结果", en: "Check-digit results" },
    mrzPassportDigit: { zh: "护照号校验位", en: "Passport number check digit" },
    mrzBirthDigit: { zh: "出生日期校验位", en: "Date of birth check digit" },
    mrzExpiryDigit: { zh: "护照有效期校验位", en: "Passport expiry check digit" },
    mrzPersonalDigit: { zh: "个人号校验位", en: "Personal number check digit" },
    mrzCompositeDigit: { zh: "综合校验位", en: "Composite check digit" },
    mrzIssuingTitle: { zh: "签发国代码", en: "Issuing state code" },
    mrzCheckOk: { zh: "通过", en: "OK" },
    familyTitle: { zh: "同行家人 / 同行人", en: "Family / travel companions" },
    familyHint: { zh: "记录同行的配偶、子女、父母或其他成员，方便一起准备材料；资料只保存在本浏览器，不上传。", en: "Keep spouse, children, parents or other travel companions for joint preparation; details stay in this browser and are not uploaded." },
    familyAdd: { zh: "添加同行人", en: "Add traveller" },
    familyClear: { zh: "清空同行人", en: "Clear companions" },
    familyEmpty: { zh: "还没有记录同行人。家庭/团体申请可添加成员。", en: "No companions yet. Add members for family/group applications." },
    familyRemove: { zh: "删除", en: "Remove" },
    familyClearConfirm: { zh: "确定清空所有同行人记录吗？此操作不可撤销。", en: "Clear all companion records? This cannot be undone." },
    familyRelationSpouse: { zh: "配偶", en: "Spouse" },
    familyRelationChild: { zh: "子女", en: "Child" },
    familyRelationParent: { zh: "父母", en: "Parent" },
    familyRelationOther: { zh: "其他同行人", en: "Other companion" },
    familySummaryTitle: { zh: "同行家人 / 同行人", en: "Family / travel companions" },
  };

  const COUNTRY_NAMES = {
    CHN: "China", USA: "United States", GBR: "United Kingdom", CAN: "Canada",
    AUS: "Australia", NZL: "New Zealand", JPN: "Japan", KOR: "South Korea",
    HKG: "Hong Kong SAR China", SGP: "Singapore", FRA: "France", DEU: "Germany",
    ITA: "Italy", ESP: "Spain", NLD: "Netherlands", CHE: "Switzerland",
    SWE: "Sweden", NOR: "Norway", DNK: "Denmark", FIN: "Finland",
    IRL: "Ireland", AUT: "Austria", BEL: "Belgium", PRT: "Portugal",
    POL: "Poland", CZE: "Czechia", HUN: "Hungary", GRC: "Greece",
    TUR: "Türkiye", IND: "India", IDN: "Indonesia", VNM: "Vietnam",
    THA: "Thailand", MYS: "Malaysia", PHL: "Philippines",
    ARE: "United Arab Emirates", SAU: "Saudi Arabia", BRA: "Brazil",
    MEX: "Mexico", ZAF: "South Africa",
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
    relation: [
      { value: "spouse", label: { zh: "配偶", en: "Spouse" } },
      { value: "child", label: { zh: "子女", en: "Child" } },
      { value: "parent", label: { zh: "父母", en: "Parent" } },
      { value: "other", label: { zh: "其他同行人", en: "Other companion" } },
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
  const mrzInput = document.getElementById("mrz-input");
  const mrzParseBtn = document.getElementById("mrz-parse");
  const mrzApplyBtn = document.getElementById("mrz-apply");
  const mrzClearBtn = document.getElementById("mrz-clear");
  const mrzStatusEl = document.getElementById("mrz-status");
  const mrzPreviewEl = document.getElementById("mrz-preview");
  const familyListEl = document.getElementById("family-list");
  const familyAddBtn = document.getElementById("family-add");
  const familyClearBtn = document.getElementById("family-clear");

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

  function defaultFamilyMember() {
    const out = {};
    for (const field of FAMILY_FIELDS) {
      out[field.key] = field.key === "relation" ? "spouse" : "";
    }
    return out;
  }

  function normalizeFamilyMember(raw) {
    const base = defaultFamilyMember();
    if (!raw || typeof raw !== "object") return base;
    for (const field of FAMILY_FIELDS) {
      if (typeof raw[field.key] === "string") {
        if (field.options) {
          const opts = OPTIONS[field.options] || [];
          if (opts.some((o) => o.value === raw[field.key])) base[field.key] = raw[field.key];
        } else {
          base[field.key] = raw[field.key];
        }
      }
    }
    return base;
  }

  function readFamily() {
    try {
      const raw = JSON.parse(localStorage.getItem(FAMILY_KEY) || "[]");
      return Array.isArray(raw) ? raw.map(normalizeFamilyMember).slice(0, 20) : [];
    } catch {
      return [];
    }
  }

  function writeFamily() {
    try {
      localStorage.setItem(FAMILY_KEY, JSON.stringify(state.family));
      return true;
    } catch {
      return false;
    }
  }

  function familyFieldLabel(field) {
    return pickLabel(field.label);
  }

  function familyMemberSummary(member) {
    const rel = (OPTIONS.relation || []).find((item) => item.value === member.relation);
    const relation = rel ? pickLabel(rel.label) : member.relation;
    const name = [member.name_zh, member.given_name, member.surname].filter(Boolean).join(" ") || L("missing");
    const birth = member.birth_date || L("missing");
    const passport = member.passport_number || L("missing");
    return `${relation}: ${name} · ${birth} · ${passport}`;
  }

  function renderFamily() {
    if (!familyListEl) return;
    familyListEl.textContent = "";
    if (!state.family.length) {
      familyListEl.append(node("p", "form-note", L("familyEmpty")));
      return;
    }
    state.family.forEach((member, index) => {
      const card = node("article", "family-card");
      const head = node("div", "family-head");
      head.append(node("strong", "", `${familyMemberSummary(member)}`));
      const remove = node("button", "profile-btn danger", L("familyRemove"));
      remove.type = "button";
      remove.addEventListener("click", () => {
        state.family.splice(index, 1);
        writeFamily();
        renderFamily();
        renderOutputs();
      });
      head.append(remove);
      const grid = node("div", "family-grid");
      for (const field of FAMILY_FIELDS) {
        const wrap = node("div", "field");
        const id = `family-${index}-${field.key}`;
        const label = document.createElement("label");
        label.htmlFor = id;
        label.textContent = familyFieldLabel(field);
        let input;
        if (field.type === "select") {
          input = document.createElement("select");
          for (const option of OPTIONS[field.options] || []) {
            const opt = document.createElement("option");
            opt.value = option.value;
            opt.textContent = pickLabel(option.label);
            if (member[field.key] === option.value) opt.selected = true;
            input.append(opt);
          }
        } else {
          input = document.createElement("input");
          input.type = field.type;
          input.value = member[field.key] || "";
        }
        input.id = id;
        input.addEventListener("input", () => {
          member[field.key] = input.value;
          writeFamily();
          if (printSummaryEl) printSummaryEl.textContent = buildReferenceText("txt");
        });
        input.addEventListener("change", () => {
          member[field.key] = input.value;
          writeFamily();
          if (printSummaryEl) printSummaryEl.textContent = buildReferenceText("txt");
        });
        wrap.append(label, input);
        grid.append(wrap);
      }
      card.append(head, grid);
      familyListEl.append(card);
    });
  }

  const state = { profile: readProfile(), family: readFamily(), statusTimer: 0, mrz: null, mrzTimer: 0 };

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
    for (const el of document.querySelectorAll("[data-placeholder-zh]")) {
      el.placeholder = lang === "zh" ? (el.dataset.placeholderZh || "") : (el.dataset.placeholderEn || "");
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

  function mrzCharValue(ch) {
    if (ch >= "0" && ch <= "9") return Number(ch);
    if (ch >= "A" && ch <= "Z") return ch.charCodeAt(0) - 55;
    if (ch === "<") return 0;
    return null;
  }

  function mrzCheckDigit(text) {
    const weights = [7, 3, 1];
    let sum = 0;
    for (let i = 0; i < text.length; i += 1) {
      const value = mrzCharValue(text[i]);
      if (value === null) return null;
      sum += value * weights[i % 3];
    }
    return sum % 10;
  }

  function mrzIsoDate(yymmdd, isExpiry) {
    if (!/^\d{6}$/.test(yymmdd)) return null;
    const yy = Number(yymmdd.slice(0, 2));
    const mm = Number(yymmdd.slice(2, 4));
    const dd = Number(yymmdd.slice(4, 6));
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
    let year;
    if (isExpiry) {
      year = 2000 + yy;
    } else {
      const currentYear = new Date().getFullYear();
      year = 2000 + yy > currentYear + 1 ? 1900 + yy : 2000 + yy;
    }
    const date = new Date(Date.UTC(year, mm - 1, dd));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== mm - 1 || date.getUTCDate() !== dd) return null;
    return `${String(year).padStart(4, "0")}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  }

  function mrzNames(raw) {
    const field = String(raw || "");
    const sep = field.indexOf("<<");
    if (sep < 0) return null;
    const surname = field.slice(0, sep).replace(/</g, " ").replace(/\s+/g, " ").trim();
    const given = field.slice(sep + 2).replace(/</g, " ").replace(/\s+/g, " ").trim();
    if (!surname) return null;
    return { surname, given };
  }

  function parseMrz(raw) {
    const cleaned = String(raw || "").toUpperCase().replace(/\r/g, "").trim();
    if (!cleaned) return { errors: [L("mrzNeedInput")], checks: [], data: null };
    let lines = cleaned.split("\n").map((line) => line.replace(/\s+/g, "")).filter(Boolean);
    if (lines.length === 1 && lines[0].length === 88) lines = [lines[0].slice(0, 44), lines[0].slice(44)];
    if (lines.length !== 2 || lines[0].length !== 44 || lines[1].length !== 44) {
      return { errors: [L("mrzInvalidFormat")], checks: [], data: null };
    }
    const [l1, l2] = lines;
    if (!/^[A-Z0-9<]+$/.test(l1) || !/^[A-Z0-9<]+$/.test(l2) || l1[0] !== "P") {
      return { errors: [L("mrzInvalidFormat")], checks: [], data: null };
    }
    const names = mrzNames(l1.slice(5));
    if (!names) return { errors: [L("mrzInvalidFormat")], checks: [], data: null };

    const passportRaw = l2.slice(0, 9);
    const passportNumber = passportRaw.replace(/</g, "");
    const issuingState = l1.slice(2, 5).replace(/</g, "");
    const nationalityCode = l2.slice(10, 13).replace(/</g, "");
    const birthRaw = l2.slice(13, 19);
    const expiryRaw = l2.slice(21, 27);
    const birthDate = mrzIsoDate(birthRaw, false);
    const expiryDate = mrzIsoDate(expiryRaw, true);
    const sexCode = l2[20];
    const gender = sexCode === "M" ? "male" : sexCode === "F" ? "female" : "other";
    const personalRaw = l2.slice(28, 42);
    const errors = [];
    const checks = [];

    const check = (name, data, actual, required) => {
      if (!required && !data.replace(/</g, "")) return;
      const expected = mrzCheckDigit(data);
      const ok = expected !== null && String(expected) === actual;
      checks.push({ ok, text: L(name) });
      if (!ok) errors.push(L(name));
    };
    if (!passportNumber) errors.push(L("mrzInvalidFormat"));
    check("mrzPassportDigit", passportRaw, l2[9], true);
    if (!birthDate) errors.push(L("mrzInvalidFormat"));
    check("mrzBirthDigit", birthRaw, l2[19], true);
    if (!expiryDate) errors.push(L("mrzInvalidFormat"));
    check("mrzExpiryDigit", expiryRaw, l2[27], true);
    check("mrzPersonalDigit", personalRaw, l2[42], false);
    const compositeData = l2.slice(0, 10) + l2.slice(13, 20) + l2.slice(21, 43);
    check("mrzCompositeDigit", compositeData, l2[43], true);

    if (errors.length) {
      const unique = [...new Set(errors)];
      return { errors: unique, checks, data: null };
    }
    const nationality = COUNTRY_NAMES[nationalityCode] || nationalityCode;
    const nationalityDisplay = COUNTRY_NAMES[nationalityCode]
      ? `${COUNTRY_NAMES[nationalityCode]} (${nationalityCode})`
      : nationalityCode;
    return {
      errors: [],
      checks,
      data: {
        patch: {
          surname: names.surname,
          given_name: names.given,
          passport_number: passportNumber,
          nationality,
          birth_date: birthDate,
          gender,
          passport_expiry_date: expiryDate,
        },
        display: {
          surname: names.surname,
          given_name: names.given,
          passport_number: passportNumber,
          nationality: nationalityDisplay,
          birth_date: birthDate,
          gender,
          passport_expiry_date: expiryDate,
          issuing_state: issuingState || "—",
        },
      },
    };
  }

  function setMrzStatus(text, autoClear) {
    if (!mrzStatusEl) return;
    mrzStatusEl.textContent = text || "";
    clearTimeout(state.mrzTimer);
    if (autoClear && text) {
      state.mrzTimer = setTimeout(() => {
        if (mrzStatusEl) mrzStatusEl.textContent = "";
      }, 5000);
    }
  }

  function renderMrzPreview(result) {
    if (!mrzPreviewEl) return;
    mrzPreviewEl.textContent = "";
    if (!result) {
      mrzPreviewEl.hidden = true;
      return;
    }
    mrzPreviewEl.hidden = false;
    mrzPreviewEl.append(node("h4", "", L("mrzPreviewTitle")));
    if (result.errors.length) {
      const list = node("ul", "check-list");
      for (const error of result.errors) list.append(node("li", "error", error));
      mrzPreviewEl.append(list);
      return;
    }
    const rows = [
      ["surname", result.data.patch.surname],
      ["given_name", result.data.patch.given_name],
      ["passport_number", result.data.patch.passport_number],
      ["nationality", result.data.display.nationality],
      ["birth_date", result.data.patch.birth_date],
      ["gender", displayValueFromOptions("gender", result.data.patch.gender)],
      ["passport_expiry_date", result.data.patch.passport_expiry_date],
      ["mrzIssuingTitle", result.data.display.issuing_state],
    ];
    const table = node("table", "ref-table");
    const tbody = document.createElement("tbody");
    for (const [key, value] of rows) {
      const tr = document.createElement("tr");
      tr.append(node("td", "ref-label", key === "mrzIssuingTitle" ? L("mrzIssuingTitle") : fieldLabel(key)));
      tr.append(node("td", "ref-value", value || "—"));
      tbody.append(tr);
    }
    table.append(tbody);
    mrzPreviewEl.append(table);
    const list = node("ul", "check-list");
    for (const item of result.checks) list.append(node("li", item.ok ? "good" : "error", item.text));
    mrzPreviewEl.append(node("h4", "", L("mrzChecksTitle")), list);
  }

  function displayValueFromOptions(fieldKey, value) {
    const field = FIELDS[fieldKey];
    if (!field || !field.options) return value;
    const opt = (OPTIONS[field.options] || []).find((item) => item.value === value);
    return opt ? pickLabel(opt.label) : value;
  }

  function parseMrzAction() {
    if (!mrzInput) return;
    const result = parseMrz(mrzInput.value);
    state.mrz = result;
    renderMrzPreview(result);
    if (mrzApplyBtn) mrzApplyBtn.disabled = result.errors.length > 0;
    if (result.errors.length) setMrzStatus(result.errors[0], false);
    else setMrzStatus(L("mrzParsed"), true);
  }

  function applyMrz() {
    if (!state.mrz || state.mrz.errors.length || !state.mrz.data) {
      setMrzStatus(L("mrzChecksumFail"), true);
      return;
    }
    const patch = state.mrz.data.patch;
    for (const [key, value] of Object.entries(patch)) {
      if (key in FIELDS && typeof value === "string") state.profile[key] = value;
    }
    writeProfile();
    renderFields();
    renderOutputs();
    setMrzStatus(L("mrzApplied"), true);
  }

  function clearMrz() {
    if (mrzInput) mrzInput.value = "";
    state.mrz = null;
    renderMrzPreview(null);
    if (mrzApplyBtn) mrzApplyBtn.disabled = true;
    setMrzStatus(L("mrzCleared"), true);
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
    if (state.family.length) {
      lines.push(style === "md" ? `## ${L("familySummaryTitle")}` : `[${L("familySummaryTitle")}]`);
      for (const member of state.family) {
        lines.push(`- ${familyMemberSummary(member)}`);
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

  function exportReference(style) {
    const base = `visa-form-reference-${state.profile.destination || "us"}`;
    if (style === "md") downloadFile(`${base}.md`, `${buildReferenceText("md")}\n`, "text/markdown;charset=utf-8");
    else downloadFile(`${base}.txt`, `${buildReferenceText("txt")}\n`, "text/plain;charset=utf-8");
    setStatus(L("exportedText"), true);
  }

  function exportProfileJson() {
    const payload = { format: "twifa-local-profile", version: 1, profile: { ...state.profile }, family: state.family.map((m) => ({ ...m })) };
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
      if (Array.isArray(parsed.family)) {
        state.family = parsed.family.map(normalizeFamilyMember).slice(0, 20);
        writeFamily();
      }
      renderFields();
      renderFamily();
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
    renderFamily();
    renderOutputs();
    if (mrzInput && mrzInput.value.trim()) {
      const result = parseMrz(mrzInput.value);
      state.mrz = result;
      renderMrzPreview(result);
      if (mrzApplyBtn) mrzApplyBtn.disabled = result.errors.length > 0;
    }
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
  if (mrzInput) {
    mrzInput.addEventListener("input", () => {
      state.mrz = null;
      if (mrzApplyBtn) mrzApplyBtn.disabled = true;
      if (mrzPreviewEl) {
        mrzPreviewEl.hidden = true;
        mrzPreviewEl.textContent = "";
      }
      if (mrzStatusEl) mrzStatusEl.textContent = "";
    });
  }
  if (mrzParseBtn) mrzParseBtn.addEventListener("click", parseMrzAction);
  if (mrzApplyBtn) mrzApplyBtn.addEventListener("click", applyMrz);
  if (mrzClearBtn) mrzClearBtn.addEventListener("click", clearMrz);
  if (familyAddBtn) {
    familyAddBtn.addEventListener("click", () => {
      if (state.family.length >= 20) return;
      state.family.push(defaultFamilyMember());
      writeFamily();
      renderFamily();
      renderOutputs();
    });
  }
  if (familyClearBtn) {
    familyClearBtn.addEventListener("click", () => {
      if (!state.family.length) return;
      if (!window.confirm(L("familyClearConfirm"))) return;
      state.family = [];
      writeFamily();
      renderFamily();
      renderOutputs();
      setStatus(L("cleared"), true);
    });
  }

  applyStatic();
  renderFields();
  renderFamily();
  renderOutputs();
})();

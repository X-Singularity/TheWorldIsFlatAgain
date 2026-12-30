// Local-only travel itinerary, cover letter and employment/leave letter templates.
// Details stay in browser localStorage; nothing is uploaded.
(() => {
  "use strict";

  const LANG_KEY = "usaciv.lang";
  const STORE_KEY = "twifa.letters.v1";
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
      zh: "本页为本地文书模板工具，不是法律意见、签证代办或获签保证；模板仅整理真实信息，请以目的地使领馆、官方签证网站和官方表格要求为准。",
      en: "General information and a local letter-template tool only; not legal advice, visa representation or a guarantee. Organise truthful information and follow the destination mission, official visa website and official forms.",
    },
    copy: { zh: "复制全文", en: "Copy full text" },
    copied: { zh: "全文已复制到剪贴板。", en: "Full text copied to clipboard." },
    copyFailed: { zh: "复制失败，请手动选择文本。", en: "Copy failed; select the text manually." },
    exported: { zh: "已导出文书文件。", en: "Document file exported." },
    cleared: { zh: "已清空本页文书内容。", en: "Cleared the letter fields on this page." },
    clearConfirm: { zh: "确定清空本页文书内容吗？本地资料卡不会被删除。", en: "Clear the fields on this page? Your local profile will not be deleted." },
    saved: { zh: "已自动保存在本浏览器。", en: "Auto-saved in this browser." },
    storageUnavailable: { zh: "浏览器本地存储不可用；内容仅在本次打开有效。", en: "Browser storage is unavailable; details only last for this page open." },
    synced: { zh: "已从本地资料卡填入可对应的字段。", en: "Matching fields were prefilled from your local profile." },
    profileMissing: { zh: "未找到本地资料卡，请先在「填表参考」页填写。", en: "No local profile found; fill it in on the Form reference page first." },
    generateDays: { zh: "按日期生成行程草稿", en: "Generate day lines from dates" },
    dateInvalid: { zh: "请先填写有效的抵达和离境日期（离境不早于抵达）。", en: "Enter valid arrival and departure dates (departure not before arrival)." },
    daysGenerated: { zh: "已生成 {n} 天行程草稿，请补全城市/住宿/活动。", en: "Generated {n} day line(s); fill in city/accommodation/activities." },
    overwriteItinerary: { zh: "将覆盖现有行程行，继续吗？", en: "This will replace the existing itinerary lines. Continue?" },
    itineraryLabel: { zh: "逐日行程（每行格式：日期 | 城市 | 住宿/交通 | 活动）", en: "Daily itinerary (one line: date | city | accommodation/transport | activities)" },
    itineraryPlaceholder: { zh: "2027-06-14 | San Jose | Hotel name / flight | Arrival and hotel check-in", en: "2027-06-14 | San Jose | Hotel name / flight | Arrival and hotel check-in" },
    fundingPlaceholder: { zh: "说明费用来源、资助人关系、行程和回国安排等要点", en: "Summarise funding source, sponsor relationship, itinerary and return plans" },
    previewEmpty: { zh: "预览将在此显示。", en: "Preview will appear here." },
  };

  const DESTINATIONS = [
    { id: "us", label: { zh: "美国", en: "United States" } },
    { id: "ca", label: { zh: "加拿大", en: "Canada" } },
    { id: "uk", label: { zh: "英国", en: "United Kingdom" } },
    { id: "eu", label: { zh: "欧盟申根", en: "Schengen Area (European Union)" } },
    { id: "au", label: { zh: "澳大利亚", en: "Australia" } },
    { id: "nz", label: { zh: "新西兰", en: "New Zealand" } },
    { id: "jp", label: { zh: "日本", en: "Japan" } },
    { id: "kr", label: { zh: "韩国", en: "South Korea" } },
  ];
  const PURPOSES = [
    { id: "visit", label: { zh: "旅游/访问", en: "tourism/visit" } },
    { id: "business", label: { zh: "商务/会议", en: "business/conference" } },
    { id: "family", label: { zh: "探亲/访友", en: "family/friend visit" } },
    { id: "study", label: { zh: "留学", en: "study" } },
    { id: "work", label: { zh: "工作", en: "work" } },
  ];
  const PAYERS = [
    { id: "self", label: { zh: "本人", en: "myself" } },
    { id: "parents", label: { zh: "父母", en: "my parents" } },
    { id: "relative", label: { zh: "其他亲属", en: "a relative" } },
    { id: "employer", label: { zh: "雇主/公司", en: "my employer/company" } },
    { id: "other", label: { zh: "其他", en: "another sponsor" } },
  ];

  const FIELDS = {
    full_name: { label: { zh: "英文姓名（与护照一致）", en: "Full name (as passport)" }, type: "text" },
    passport_number: { label: { zh: "护照号", en: "Passport number" }, type: "text" },
    nationality: { label: { zh: "国籍", en: "Nationality" }, type: "text", placeholder: "China" },
    birth_date: { label: { zh: "出生日期", en: "Date of birth" }, type: "date" },
    email: { label: { zh: "邮箱", en: "Email" }, type: "email" },
    phone: { label: { zh: "手机/联系电话", en: "Phone" }, type: "tel" },
    home_address: { label: { zh: "家庭住址", en: "Home address" }, type: "text", wide: true },
    employer_or_school: { label: { zh: "雇主/学校名称", en: "Employer / school name" }, type: "text", wide: true },
    job_title: { label: { zh: "职位/专业", en: "Job title / programme" }, type: "text" },
    employment_start: { label: { zh: "入职/入学时间（可选）", en: "Employment/study start date (optional)" }, type: "text" },
    monthly_income: { label: { zh: "月收入（可选）", en: "Monthly income (optional)" }, type: "text" },
    employer_address: { label: { zh: "雇主/学校地址", en: "Employer / school address" }, type: "text", wide: true },
    employer_phone: { label: { zh: "公司电话", en: "Company phone" }, type: "tel" },
    employer_website: { label: { zh: "公司官网（可选）", en: "Company website (optional)" }, type: "url" },
    destination: { label: { zh: "目的地/申请国家", en: "Destination / applying to" }, type: "select", options: DESTINATIONS },
    purpose: { label: { zh: "出行目的", en: "Purpose of travel" }, type: "select", options: PURPOSES },
    arrival_date: { label: { zh: "计划抵达日期", en: "Planned arrival date" }, type: "date" },
    departure_date: { label: { zh: "计划离境日期", en: "Planned departure date" }, type: "date" },
    stay_address: { label: { zh: "停留地址/酒店", en: "Accommodation / address during stay" }, type: "text", wide: true },
    invitee_contact: { label: { zh: "邀请人/接待方/联系人", en: "Inviter / host / contact" }, type: "text", wide: true },
    payer: { label: { zh: "费用承担者", en: "Who pays" }, type: "select", options: PAYERS },
    payer_name: { label: { zh: "费用承担者姓名/公司", en: "Payer name / company" }, type: "text" },
    funding_summary: { label: { zh: "费用与行程说明要点（可选）", en: "Funding/itinerary summary notes (optional)" }, type: "textarea", wide: true, placeholderKey: "fundingPlaceholder" },
    "itinerary-lines": { label: { zh: "逐日行程（每行格式：日期 | 城市 | 住宿/交通 | 活动）", en: "Daily itinerary (one line: date | city | accommodation/transport | activities)" }, type: "textarea", wide: true, placeholderKey: "itineraryPlaceholder", wideRows: 5 },
  };

  const GROUPS = [
    { title: { zh: "申请人信息", en: "Applicant" }, types: ["itinerary", "cover", "employment"], fields: ["full_name", "passport_number", "nationality", "birth_date", "email", "phone", "home_address"] },
    { title: { zh: "工作/学业信息", en: "Employment / study" }, types: ["cover", "employment"], fields: ["employer_or_school", "job_title", "employment_start", "monthly_income", "employer_address", "employer_phone", "employer_website"] },
    { title: { zh: "行程与费用", en: "Trip and funding" }, types: ["itinerary", "cover"], fields: ["destination", "purpose", "arrival_date", "departure_date", "stay_address", "invitee_contact", "payer", "payer_name", "funding_summary"] },
    { title: { zh: "逐日行程", en: "Daily itinerary" }, types: ["itinerary"], fields: ["itinerary-lines"] },
  ];

  const PROFILE_MAP = {
    passport_number: "passport_number",
    nationality: "nationality",
    birth_date: "birth_date",
    email: "email",
    phone: "phone",
    employer_or_school: "employer_or_school",
    job_title: "job_title",
    employer_address: "employer_address",
    monthly_income: "monthly_income",
    arrival_date: "arrival_date",
    departure_date: "departure_date",
    stay_address: "stay_address",
    invitee_contact: "invitee_contact",
    payer_name: "payer_name",
  };

  const typeSelect = document.getElementById("letter-type");
  const fieldsEl = document.getElementById("letters-fields");
  const previewEl = document.getElementById("letter-preview");
  const statusEl = document.getElementById("letters-status");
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

  function defaultData() {
    const out = { letter_type: "itinerary" };
    for (const key of Object.keys(FIELDS)) out[key] = "";
    out.destination = "us";
    out.purpose = "visit";
    out.payer = "self";
    return out;
  }

  function profilePrefill() {
    const out = {};
    try {
      const profile = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
      if (!profile || typeof profile !== "object") return out;
      const full = [profile.given_name, profile.surname].map((v) => String(v || "").trim()).filter(Boolean).join(" ");
      if (full) out.full_name = full;
      else if (profile.name_zh) out.full_name = String(profile.name_zh);
      if (profile.address) out.home_address = String(profile.address);
      for (const [src, dest] of Object.entries(PROFILE_MAP)) {
        if (typeof profile[src] === "string" && profile[src].trim()) out[dest] = profile[src].trim();
      }
      if (DESTINATIONS.some((d) => d.id === profile.destination)) out.destination = profile.destination;
      if (PURPOSES.some((p) => p.id === profile.purpose)) out.purpose = profile.purpose;
      if (PAYERS.some((p) => p.id === profile.payer)) out.payer = profile.payer;
    } catch {
      // Ignore unavailable/malformed profile.
    }
    return out;
  }

  function validValue(key, value) {
    const field = FIELDS[key];
    if (!field || typeof value !== "string") return false;
    if (field.options) return value === "" || field.options.some((o) => o.id === value);
    return true;
  }

  function readData() {
    const base = defaultData();
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (saved && typeof saved === "object") {
        for (const key of Object.keys(FIELDS)) {
          if (typeof saved[key] === "string" && validValue(key, saved[key])) base[key] = saved[key];
        }
        if (saved.letter_type === "itinerary" || saved.letter_type === "cover" || saved.letter_type === "employment") base.letter_type = saved.letter_type;
        return base;
      }
    } catch {
      // Fall through to profile prefill.
    }
    const prefill = profilePrefill();
    for (const [key, value] of Object.entries(prefill)) {
      if (key in FIELDS && validValue(key, value)) base[key] = value;
    }
    return base;
  }

  const state = { data: readData(), statusTimer: 0, busy: false };

  function writeData() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state.data));
      return true;
    } catch {
      return false;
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
    if (typeSelect) typeSelect.value = state.data.letter_type || "itinerary";
  }

  function updateField(key, value) {
    state.data[key] = String(value || "");
    const saved = writeData();
    if (!saved) setStatus(L("storageUnavailable"), false);
    renderPreview();
  }

  function renderFields() {
    if (!fieldsEl) return;
    fieldsEl.textContent = "";
    for (const group of GROUPS) {
      if (!group.types.includes(state.data.letter_type)) continue;
      const groupEl = node("div", "field-group");
      groupEl.append(node("h3", "", pick(group.title)));
      const grid = node("div", "field-grid");
      for (const key of group.fields) {
        const field = FIELDS[key];
        const wrap = node("div", field.wide ? "field field-wide" : "field");
        const label = node("label", "", pick(field.label));
        label.htmlFor = `letters-${key}`;
        let control;
        if (field.type === "select") {
          control = document.createElement("select");
          for (const opt of field.options || []) control.append(new Option(pick(opt.label), opt.id));
        } else if (field.type === "textarea") {
          control = document.createElement("textarea");
          if (field.wideRows) control.rows = field.wideRows;
          if (field.placeholderKey) control.placeholder = L(field.placeholderKey);
        } else {
          control = document.createElement("input");
          control.type = field.type || "text";
          if (field.placeholder) control.placeholder = field.placeholder;
        }
        control.id = `letters-${key}`;
        control.name = key;
        control.value = state.data[key] || "";
        control.addEventListener("input", () => updateField(key, control.value));
        control.addEventListener("change", () => updateField(key, control.value));
        wrap.append(label, control);
        grid.append(wrap);
        if (key === "itinerary-lines") {
          const generate = node("button", "letter-btn", L("generateDays"));
          generate.type = "button";
          generate.id = "letters-generate-days";
          generate.addEventListener("click", generateDays);
          grid.append(generate);
        }
      }
      groupEl.append(grid);
      fieldsEl.append(groupEl);
    }
  }

  function fieldVal(key) {
    const raw = String(state.data[key] || "").trim();
    if (raw) return raw;
    const field = FIELDS[key];
    return field ? `[${field.label.en}]` : "[ ]";
  }

  function optionLabel(list, value) {
    const found = list.find((item) => item.id === value);
    return found ? found.label.en : `[${value || "value"}]`;
  }

  function destLabel() {
    return optionLabel(DESTINATIONS, state.data.destination);
  }

  function purposeLabel() {
    return optionLabel(PURPOSES, state.data.purpose);
  }

  function payerDisplay() {
    if (state.data.payer && state.data.payer !== "self" && String(state.data.payer_name || "").trim()) {
      return state.data.payer_name.trim();
    }
    if (state.data.payer && state.data.payer !== "self") {
      return `${optionLabel(PAYERS, state.data.payer)}${state.data.payer_name ? ` (${state.data.payer_name})` : ""}`;
    }
    return "myself";
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function calendarDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function cleanLines(text) {
    return String(text || "").split("\n").map((line) => line.trim()).filter(Boolean);
  }

  function parseItineraryRows() {
    const lines = cleanLines(state.data["itinerary-lines"]);
    if (!lines.length) return [["[Date]", "[City]", "[Accommodation / transport]", "[Planned activities]"]];
    return lines.map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      while (parts.length < 4) parts.push("[Details]");
      return parts.slice(0, 4);
    });
  }

  function itineraryData() {
    const meta = [
      ["Applicant", fieldVal("full_name")],
      ["Passport number", fieldVal("passport_number")],
      ["Nationality", fieldVal("nationality")],
      ["Destination", destLabel()],
      ["Travel dates", `${fieldVal("arrival_date")} – ${fieldVal("departure_date")}`],
      ["Accommodation / contact", `${fieldVal("stay_address")}${String(state.data.invitee_contact || "").trim() ? `; ${state.data.invitee_contact.trim()}` : ""}`],
    ];
    return {
      title: "TRAVEL ITINERARY",
      meta,
      columns: ["Date", "City / Area", "Accommodation / Transport", "Planned Activities"],
      rows: parseItineraryRows(),
      signature: ["Applicant signature", "Date"],
      note: "Prepared for visa application reference; actual bookings and dates should match the final travel documents.",
    };
  }

  function coverData() {
    const name = fieldVal("full_name");
    const passport = fieldVal("passport_number");
    const nationality = fieldVal("nationality");
    const dest = destLabel();
    const purpose = purposeLabel();
    const arrival = fieldVal("arrival_date");
    const departure = fieldVal("departure_date");
    const occupation = fieldVal("job_title");
    const employer = fieldVal("employer_or_school");
    const stay = fieldVal("stay_address");
    const invitee = fieldVal("invitee_contact");
    const funding = fieldVal("funding_summary");
    const paragraphs = [
      `I am writing in support of my visa application for ${dest}. I am a citizen of ${nationality} and hold passport number ${passport}.`,
      `The purpose of my visit is ${purpose}. I plan to travel from ${arrival} to ${departure}. My planned accommodation is ${stay}${String(state.data.invitee_contact || "").trim() ? `, and my contact/host is ${invitee}` : ""}.`,
      `I am currently ${occupation} at ${employer}. The cost of this trip will be covered by ${payerDisplay()}. ${funding}`,
      "I have stable work, family and other ties in my home country and will return on schedule after my visit. I have attached the supporting documents requested for my application.",
    ];
    return {
      date: calendarDate(),
      recipient: ["To: Visa Officer / Visa Section", `${dest} Embassy / Consulate`],
      subject: `Visa Application Cover Letter – ${name}`,
      salutation: "Dear Visa Officer,",
      paragraphs,
      closing: "Yours faithfully,",
      signature: [name, fieldVal("phone"), fieldVal("email")],
      note: "Prepared for visa application reference only; ensure all statements are true and consistent with your documents.",
    };
  }

  function employmentData() {
    const name = fieldVal("full_name");
    const passport = fieldVal("passport_number");
    const employer = fieldVal("employer_or_school");
    const title = fieldVal("job_title");
    const start = fieldVal("employment_start");
    const arrival = fieldVal("arrival_date");
    const departure = fieldVal("departure_date");
    const dest = destLabel();
    const income = fieldVal("monthly_income");
    const phone = fieldVal("employer_phone");
    const website = fieldVal("employer_website");
    const paragraphs = [
      `This is to certify that ${name}, passport number ${passport}, is employed by ${employer} as ${title}${String(state.data.employment_start || "").trim() ? ` since ${start}` : ""}.`,
      `We have approved leave for ${name} from ${arrival} to ${departure} for the purpose of travelling to ${dest}. The employee will return on schedule after the trip and resume duties at our company.`,
      `During employment, the employee's monthly income is ${income}. The employee is in good standing with our company.`,
      `Should you require any further information, please contact us at ${phone}${String(state.data.employer_website || "").trim() ? ` or ${website}` : ""}.`,
    ];
    return {
      letterhead: "[Company Letterhead]",
      date: calendarDate(),
      title: "TO WHOM IT MAY CONCERN",
      subject: `Employment and Leave Certification – ${name}`,
      salutation: "Dear Sir or Madam,",
      paragraphs,
      closing: "Sincerely,",
      signature: ["[Authorized Signature / Company Seal]", employer, fieldVal("employer_address"), `${phone}${String(state.data.employer_website || "").trim() ? ` · ${website}` : ""}`],
      note: "Print on official company letterhead, have an authorised signatory sign and, where required, affix the company seal.",
    };
  }

  function currentData() {
    if (state.data.letter_type === "cover") return coverData();
    if (state.data.letter_type === "employment") return employmentData();
    return itineraryData();
  }

  function appendMeta(dl, meta) {
    for (const [key, value] of meta) {
      dl.append(node("dt", "", key), node("dd", "", value));
    }
  }

  function renderPreview() {
    if (!previewEl) return;
    previewEl.textContent = "";
    const data = currentData();
    if (state.data.letter_type === "itinerary") {
      previewEl.append(node("h1", "", data.title));
      const dl = node("dl", "letter-meta");
      appendMeta(dl, data.meta);
      previewEl.append(dl);
      const table = node("table");
      const thead = document.createElement("thead");
      const headRow = document.createElement("tr");
      for (const col of data.columns) headRow.append(node("th", "", col));
      thead.append(headRow);
      table.append(thead);
      const tbody = document.createElement("tbody");
      for (const row of data.rows) {
        const tr = document.createElement("tr");
        for (const cell of row) tr.append(node("td", "", cell));
        tbody.append(tr);
      }
      table.append(tbody);
      previewEl.append(table);
      const sig = node("p", "letter-signature");
      sig.append(node("span", "", `${data.signature[0]}: `), node("span", "letter-line", "________________"), document.createTextNode("    "), node("span", "", `${data.signature[1]}: `), node("span", "letter-line", "____________"));
      previewEl.append(sig, node("p", "letter-note", data.note));
      return;
    }
    const doc = currentData();
    if (state.data.letter_type === "employment") {
      previewEl.append(node("p", "letter-date", doc.letterhead));
      previewEl.append(node("p", "letter-date", doc.date));
      previewEl.append(node("h1", "", doc.title));
    } else {
      previewEl.append(node("p", "letter-date", doc.date));
      for (const line of doc.recipient || []) previewEl.append(node("p", "letter-to", line));
    }
    previewEl.append(node("h2", "", doc.subject));
    previewEl.append(node("p", "", doc.salutation));
    for (const paragraph of doc.paragraphs) previewEl.append(node("p", "", paragraph.trim()));
    previewEl.append(node("p", "", doc.closing));
    const sig = node("div", "letter-signature");
    for (const line of doc.signature) sig.append(node("p", "", line));
    previewEl.append(sig, node("p", "letter-note", doc.note));
  }

  function buildText(style) {
    const data = currentData();
    const lines = [];
    const heading = (text) => lines.push(style === "md" ? `# ${text}` : text);
    if (state.data.letter_type === "itinerary") {
      heading(data.title);
      lines.push("");
      for (const [key, value] of data.meta) {
        lines.push(style === "md" ? `- **${key}**: ${value}` : `${key}: ${value}`);
      }
      lines.push("");
      if (style === "md") {
        lines.push(`| ${data.columns.join(" | ")} |`, `| ${data.columns.map(() => "---").join(" | ")} |`);
        for (const row of data.rows) lines.push(`| ${row.join(" | ")} |`);
      } else {
        for (const row of data.rows) lines.push(row.join(" | "));
      }
      lines.push("", `${data.signature[0]}: ________________    ${data.signature[1]}: ____________`, "", data.note);
      return lines.join("\n");
    }
    if (state.data.letter_type === "employment") {
      heading(data.letterhead);
      lines.push("", data.date, "", data.title, "", data.subject, "", data.salutation, "");
      lines.push(...data.paragraphs, "", data.closing, "");
      lines.push(...data.signature, "", data.note);
      return lines.join("\n");
    }
    lines.push(data.date, "", ...(data.recipient || []), "", data.subject, "", data.salutation, "");
    lines.push(...data.paragraphs, "", data.closing, "", ...data.signature, "", data.note);
    return lines.join("\n");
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

  function exportFile(style) {
    const base = `visa-${state.data.letter_type || "letter"}`;
    if (style === "md") downloadFile(`${base}.md`, `${buildText("md")}\n`, "text/markdown;charset=utf-8");
    else downloadFile(`${base}.txt`, `${buildText("txt")}\n`, "text/plain;charset=utf-8");
    setStatus(L("exported"), true);
  }

  function generateDays() {
    const arrival = parseDate(state.data.arrival_date);
    const departure = parseDate(state.data.departure_date);
    if (!arrival || !departure || departure < arrival) {
      setStatus(L("dateInvalid"), true);
      return;
    }
    if (String(state.data["itinerary-lines"] || "").trim() && !window.confirm(L("overwriteItinerary"))) return;
    const lines = [];
    let current = arrival;
    let count = 0;
    while (current <= departure && count < 60) {
      const iso = current.toISOString().slice(0, 10);
      lines.push(`${iso} | [City] | [Accommodation / transport] | [Planned activity]`);
      current = new Date(current.getTime() + 86400000);
      count += 1;
    }
    state.data["itinerary-lines"] = lines.join("\n");
    writeData();
    renderFields();
    renderPreview();
    setStatus(L("daysGenerated").replace("{n}", lines.length), true);
  }

  function syncProfile() {
    const prefill = profilePrefill();
    if (!Object.keys(prefill).length) {
      setStatus(L("profileMissing"), true);
      return;
    }
    for (const [key, value] of Object.entries(prefill)) {
      if (key in FIELDS && validValue(key, value)) state.data[key] = value;
    }
    writeData();
    renderFields();
    renderPreview();
    setStatus(L("synced"), true);
  }

  function clearAll() {
    if (!window.confirm(L("clearConfirm"))) return;
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {
      // Ignore storage errors.
    }
    const keepType = state.data.letter_type;
    state.data = defaultData();
    state.data.letter_type = keepType;
    renderFields();
    renderPreview();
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
    renderPreview();
  }

  if (typeSelect) {
    typeSelect.addEventListener("change", () => {
      state.data.letter_type = typeSelect.value;
      writeData();
      renderFields();
      renderPreview();
    });
  }
  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  const syncBtn = document.getElementById("letters-sync-profile");
  const copyBtn = document.getElementById("letters-copy");
  const exportTxtBtn = document.getElementById("letters-export-txt");
  const exportMdBtn = document.getElementById("letters-export-md");
  const printBtn = document.getElementById("letters-print");
  const clearBtn = document.getElementById("letters-clear");
  if (syncBtn) syncBtn.addEventListener("click", syncProfile);
  if (copyBtn) copyBtn.addEventListener("click", () => copyText(buildText("txt")));
  if (exportTxtBtn) exportTxtBtn.addEventListener("click", () => exportFile("txt"));
  if (exportMdBtn) exportMdBtn.addEventListener("click", () => exportFile("md"));
  if (printBtn) printBtn.addEventListener("click", () => window.print());
  if (clearBtn) clearBtn.addEventListener("click", clearAll);

  applyStatic();
  renderFields();
  renderPreview();
})();

// Local-only backup helpers shared by /visa/ and /yqbao/.
// Exposes window.TWIFABackup with collect(), parse(), summary() and apply().
(() => {
  "use strict";

  const FORMAT = "twifa-local-backup";
  const VERSION = 1;
  const CHECK_PREFIX = "twifa.checklist.v1.";
  const TIMELINE_PREFIX = "twifa.timeline.v1.";
  const MY_KEY = "yqbao.my.v1";
  const LANG_KEY = "usaciv.lang";
  const PROFILE_KEY = "twifa.profile.v1";
  const INTERVIEW_KEY = "twifa.interview.v1";
  const LETTERS_KEY = "twifa.letters.v1";
  const APPSTATUS_KEY = "twifa.appstatus.v1";
  const ID_RE = /^[a-z0-9_-]{1,40}$/i;
  const FIELD_KEY_RE = /^[a-z0-9_-]{1,80}$/i;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const PROFILE_FIELDS = [
    "surname", "given_name", "name_zh", "gender", "birth_date", "nationality",
    "birth_place", "passport_number", "passport_issue_date", "passport_expiry_date",
    "passport_issue_place", "email", "phone", "address", "city", "postal_code",
    "country", "occupation", "employer_or_school", "job_title", "monthly_income",
    "employer_address", "destination", "purpose", "arrival_date", "departure_date",
    "stay_address", "invitee_contact", "payer", "payer_name", "payer_relation",
  ];
  const LETTER_TYPES = new Set(["itinerary", "cover", "employment"]);
  const LETTER_FIELDS = [
    "full_name", "passport_number", "nationality", "birth_date", "email", "phone",
    "home_address", "employer_or_school", "job_title", "employment_start",
    "monthly_income", "employer_address", "employer_phone", "employer_website",
    "destination", "purpose", "arrival_date", "departure_date", "stay_address",
    "invitee_contact", "payer", "payer_name", "funding_summary", "itinerary-lines",
  ];
  const STATUS_STAGES = new Set([
    "preparing", "scheduled", "submitted", "processing",
    "request", "approved", "refused", "withdrawn",
  ]);
  const STATUS_FIELDS = [
    "appointment_date", "appointment_time", "center", "submission_date",
    "decision_date", "request_due", "passport_status", "notes",
  ];

  function safeRead(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage failures
    }
  }

  function allKeys() {
    const keys = [];
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key) keys.push(key);
      }
    } catch {
      // ignore storage failures
    }
    return keys;
  }

  function parseJson(raw, fallback) {
    if (typeof raw !== "string") return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function normalizeChecks(value) {
    if (!Array.isArray(value)) return [];
    const out = [];
    for (const item of value) {
      const n = Number(item);
      if (Number.isInteger(n) && n >= 0 && !out.includes(n)) out.push(n);
    }
    return out.sort((a, b) => a - b);
  }

  function normalizeTimeline(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const date = typeof value.date === "string" && DATE_RE.test(value.date) ? value.date : "";
    const leadNumber = Number(value.lead);
    const lead = Number.isFinite(leadNumber) ? Math.max(1, Math.min(52, Math.round(leadNumber))) : 12;
    return { date, lead };
  }

  function normalizeStringFields(value, allowedKeys, strict) {
    if (value == null) return {};
    if (typeof value !== "object" || Array.isArray(value)) {
      if (strict) throw new Error("invalid-format");
      return {};
    }
    const allowed = new Set(allowedKeys);
    const out = {};
    for (const [key, raw] of Object.entries(value)) {
      if (!allowed.has(key)) continue;
      if (typeof raw !== "string") {
        if (strict) throw new Error("invalid-format");
        continue;
      }
      if (raw.trim()) out[key] = raw;
    }
    return out;
  }

  function normalizeProfile(value, strict) {
    return normalizeStringFields(value, PROFILE_FIELDS, strict);
  }

  function normalizeInterview(value, strict) {
    if (value == null) return null;
    if (typeof value !== "object" || Array.isArray(value)) {
      if (strict) throw new Error("invalid-format");
      return null;
    }
    const dest = typeof value.dest === "string" ? value.dest : "";
    const purpose = typeof value.purpose === "string" ? value.purpose : "";
    if (value.dest != null && typeof value.dest !== "string" && strict) throw new Error("invalid-format");
    if (value.purpose != null && typeof value.purpose !== "string" && strict) throw new Error("invalid-format");
    const answers = {};
    if (value.answers != null) {
      if (typeof value.answers !== "object" || Array.isArray(value.answers)) {
        if (strict) throw new Error("invalid-format");
      } else {
        for (const [id, raw] of Object.entries(value.answers)) {
          if (!FIELD_KEY_RE.test(id)) continue;
          if (typeof raw !== "string") {
            if (strict) throw new Error("invalid-format");
            continue;
          }
          if (raw.trim()) answers[id] = raw;
        }
      }
    }
    const checked = {};
    if (value.checked != null) {
      if (typeof value.checked !== "object" || Array.isArray(value.checked)) {
        if (strict) throw new Error("invalid-format");
      } else {
        for (const [id, raw] of Object.entries(value.checked)) {
          if (!FIELD_KEY_RE.test(id)) continue;
          if (typeof raw !== "boolean") {
            if (strict) throw new Error("invalid-format");
            continue;
          }
          if (raw === true) checked[id] = true;
        }
      }
    }
    return { dest, purpose, answers, checked };
  }

  function normalizeLetters(value, strict) {
    if (value == null) return null;
    if (typeof value !== "object" || Array.isArray(value)) {
      if (strict) throw new Error("invalid-format");
      return null;
    }
    let letterType = "itinerary";
    if (value.letter_type != null) {
      if (typeof value.letter_type !== "string" || (value.letter_type && !LETTER_TYPES.has(value.letter_type))) {
        if (strict) throw new Error("invalid-format");
      } else if (LETTER_TYPES.has(value.letter_type)) {
        letterType = value.letter_type;
      }
    }
    return { letter_type: letterType, ...normalizeStringFields(value, LETTER_FIELDS, strict) };
  }

  function normalizeAppStatus(value, strict) {
    if (value == null) return {};
    if (typeof value !== "object" || Array.isArray(value)) {
      if (strict) throw new Error("invalid-format");
      return {};
    }
    const out = {};
    for (const [id, raw] of Object.entries(value)) {
      if (!ID_RE.test(id)) continue;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        if (strict) throw new Error("invalid-format");
        continue;
      }
      let stage = "preparing";
      if (raw.stage != null) {
        if (typeof raw.stage !== "string" || !STATUS_STAGES.has(raw.stage)) {
          if (strict) throw new Error("invalid-format");
        } else {
          stage = raw.stage;
        }
      }
      const record = { stage };
      const fields = normalizeStringFields(raw, STATUS_FIELDS, strict);
      for (const [key, val] of Object.entries(fields)) record[key] = val;
      out[id] = record;
    }
    return out;
  }

  function collect() {
    const checklists = {};
    const timelines = {};
    for (const key of allKeys()) {
      if (key.startsWith(CHECK_PREFIX)) {
        const id = key.slice(CHECK_PREFIX.length);
        if (!ID_RE.test(id)) continue;
        const list = normalizeChecks(parseJson(safeRead(key), []));
        if (list.length) checklists[id] = list;
      } else if (key.startsWith(TIMELINE_PREFIX)) {
        const id = key.slice(TIMELINE_PREFIX.length);
        if (!ID_RE.test(id)) continue;
        const tl = normalizeTimeline(parseJson(safeRead(key), null));
        if (tl) timelines[id] = tl;
      }
    }
    let my = [];
    const rawMy = parseJson(safeRead(MY_KEY), []);
    if (Array.isArray(rawMy)) {
      my = [...new Set(rawMy.filter((id) => typeof id === "string" && ID_RE.test(id)))];
    }
    const storedLang = safeRead(LANG_KEY);
    const payload = {
      format: FORMAT,
      version: VERSION,
      exported_at: new Date().toISOString(),
      checklists,
      timelines,
      my,
    };
    if (storedLang === "zh" || storedLang === "en") payload.lang = storedLang;

    const profile = normalizeProfile(parseJson(safeRead(PROFILE_KEY), {}), false);
    if (Object.keys(profile).length) payload.profile = profile;
    const interview = normalizeInterview(parseJson(safeRead(INTERVIEW_KEY), null), false);
    if (interview && (interview.dest || interview.purpose || Object.keys(interview.answers).length || Object.keys(interview.checked).length)) {
      payload.interview = interview;
    }
    const letters = normalizeLetters(parseJson(safeRead(LETTERS_KEY), null), false);
    if (letters && Object.keys(letters).some((key) => key !== "letter_type" && letters[key])) {
      payload.letters = letters;
    }
    const appstatus = normalizeAppStatus(parseJson(safeRead(APPSTATUS_KEY), {}), false);
    if (Object.keys(appstatus).length) payload.appstatus = appstatus;
    return payload;
  }

  function parse(raw) {
    let data;
    if (typeof raw === "string") {
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error("invalid-json");
      }
    } else {
      data = raw;
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("invalid-format");
    if (data.format !== FORMAT) throw new Error("invalid-format");
    if (data.version !== VERSION) throw new Error("unsupported-version");

    const checklists = {};
    if (data.checklists != null) {
      if (typeof data.checklists !== "object" || Array.isArray(data.checklists)) throw new Error("invalid-format");
      for (const [id, value] of Object.entries(data.checklists)) {
        if (!ID_RE.test(id)) continue;
        if (!Array.isArray(value)) throw new Error("invalid-format");
        checklists[id] = normalizeChecks(value);
      }
    }

    const timelines = {};
    if (data.timelines != null) {
      if (typeof data.timelines !== "object" || Array.isArray(data.timelines)) throw new Error("invalid-format");
      for (const [id, value] of Object.entries(data.timelines)) {
        if (!ID_RE.test(id)) continue;
        const tl = normalizeTimeline(value);
        if (!tl) throw new Error("invalid-format");
        timelines[id] = tl;
      }
    }

    let my = [];
    if (data.my != null) {
      if (!Array.isArray(data.my)) throw new Error("invalid-format");
      my = [...new Set(data.my.filter((id) => typeof id === "string" && ID_RE.test(id)))];
    }

    const profile = data.profile != null ? normalizeProfile(data.profile, true) : {};
    const interview = data.interview != null ? normalizeInterview(data.interview, true) : null;
    const letters = data.letters != null ? normalizeLetters(data.letters, true) : null;
    const appstatus = data.appstatus != null ? normalizeAppStatus(data.appstatus, true) : {};
    const lang = data.lang === "zh" || data.lang === "en" ? data.lang : "";
    return {
      format: FORMAT,
      version: VERSION,
      exported_at: typeof data.exported_at === "string" ? data.exported_at : "",
      checklists,
      timelines,
      my,
      lang,
      profile,
      interview,
      letters,
      appstatus,
    };
  }

  function summary(backup) {
    const checklists = backup && backup.checklists ? backup.checklists : {};
    const timelines = backup && backup.timelines ? backup.timelines : {};
    const profile = backup && backup.profile ? backup.profile : {};
    const interview = backup && backup.interview ? backup.interview : null;
    const letters = backup && backup.letters ? backup.letters : null;
    const appstatus = backup && backup.appstatus ? backup.appstatus : {};
    const checklistGuides = Object.keys(checklists).length;
    const checklistItems = Object.values(checklists).reduce(
      (total, list) => total + (Array.isArray(list) ? list.length : 0),
      0,
    );
    return {
      checklistGuides,
      checklistItems,
      timelines: Object.keys(timelines).length,
      my: backup && Array.isArray(backup.my) ? backup.my.length : 0,
      profileFields: Object.keys(profile).length,
      interviewAnswers: interview && interview.answers ? Object.keys(interview.answers).length : 0,
      interviewChecked: interview && interview.checked ? Object.keys(interview.checked).length : 0,
      lettersFields: letters ? Object.keys(letters).filter((key) => key !== "letter_type" && letters[key]).length : 0,
      statusRecords: Object.keys(appstatus).length,
    };
  }

  function apply(raw, mode = "merge") {
    if (mode !== "merge" && mode !== "replace") throw new Error("invalid-mode");
    const data = parse(raw);
    if (mode === "replace") {
      for (const key of allKeys()) {
        if (
          key.startsWith(CHECK_PREFIX) || key.startsWith(TIMELINE_PREFIX) || key === MY_KEY
          || key === PROFILE_KEY || key === INTERVIEW_KEY || key === LETTERS_KEY || key === APPSTATUS_KEY
        ) safeRemove(key);
      }
      for (const [id, list] of Object.entries(data.checklists)) {
        if (list.length) safeWrite(CHECK_PREFIX + id, JSON.stringify(list));
      }
      for (const [id, tl] of Object.entries(data.timelines)) {
        safeWrite(TIMELINE_PREFIX + id, JSON.stringify(tl));
      }
      if (data.my.length) safeWrite(MY_KEY, JSON.stringify(data.my));
      if (Object.keys(data.profile).length) safeWrite(PROFILE_KEY, JSON.stringify(data.profile));
      if (data.interview) safeWrite(INTERVIEW_KEY, JSON.stringify(data.interview));
      if (data.letters) safeWrite(LETTERS_KEY, JSON.stringify(data.letters));
      if (Object.keys(data.appstatus).length) safeWrite(APPSTATUS_KEY, JSON.stringify(data.appstatus));
    } else {
      for (const [id, list] of Object.entries(data.checklists)) {
        if (!list.length) continue;
        const key = CHECK_PREFIX + id;
        const existing = normalizeChecks(parseJson(safeRead(key), []));
        const merged = [...new Set([...existing, ...list])].sort((a, b) => a - b);
        safeWrite(key, JSON.stringify(merged));
      }
      for (const [id, tl] of Object.entries(data.timelines)) {
        const key = TIMELINE_PREFIX + id;
        const existing = normalizeTimeline(parseJson(safeRead(key), null));
        const next = existing ? { date: tl.date || existing.date, lead: tl.lead } : tl;
        safeWrite(key, JSON.stringify(next));
      }
      if (data.my.length) {
        const existing = parseJson(safeRead(MY_KEY), []);
        const base = Array.isArray(existing)
          ? existing.filter((id) => typeof id === "string" && ID_RE.test(id))
          : [];
        const merged = [...new Set([...base, ...data.my])];
        safeWrite(MY_KEY, JSON.stringify(merged));
      }
      if (Object.keys(data.profile).length) {
        const existing = normalizeProfile(parseJson(safeRead(PROFILE_KEY), {}), false);
        const merged = { ...existing };
        for (const [key, value] of Object.entries(data.profile)) {
          if (!merged[key]) merged[key] = value;
        }
        safeWrite(PROFILE_KEY, JSON.stringify(merged));
      }
      if (data.interview) {
        const existing = normalizeInterview(parseJson(safeRead(INTERVIEW_KEY), null), false)
          || { dest: "", purpose: "", answers: {}, checked: {} };
        const merged = {
          dest: existing.dest || data.interview.dest || "",
          purpose: existing.purpose || data.interview.purpose || "",
          answers: { ...data.interview.answers, ...existing.answers },
          checked: {},
        };
        for (const id of new Set([...Object.keys(existing.checked), ...Object.keys(data.interview.checked)])) {
          if (existing.checked[id] || data.interview.checked[id]) merged.checked[id] = true;
        }
        safeWrite(INTERVIEW_KEY, JSON.stringify(merged));
      }
      if (data.letters) {
        const existing = normalizeLetters(parseJson(safeRead(LETTERS_KEY), null), false) || { letter_type: "itinerary" };
        const merged = {
          letter_type: existing.letter_type || data.letters.letter_type || "itinerary",
        };
        for (const key of LETTER_FIELDS) {
          const current = existing[key] || "";
          const incoming = data.letters[key] || "";
          if (current) merged[key] = current;
          else if (incoming) merged[key] = incoming;
        }
        safeWrite(LETTERS_KEY, JSON.stringify(merged));
      }
      if (Object.keys(data.appstatus).length) {
        const existing = normalizeAppStatus(parseJson(safeRead(APPSTATUS_KEY), {}), false);
        const merged = { ...existing };
        for (const [id, incoming] of Object.entries(data.appstatus)) {
          const current = merged[id];
          if (!current) {
            merged[id] = { ...incoming };
            continue;
          }
          const next = { ...current };
          if ((!current.stage || current.stage === "preparing") && incoming.stage) next.stage = incoming.stage;
          for (const key of STATUS_FIELDS) {
            if (!next[key] && incoming[key]) next[key] = incoming[key];
          }
          merged[id] = next;
        }
        safeWrite(APPSTATUS_KEY, JSON.stringify(merged));
      }
    }
    if (data.lang === "zh" || data.lang === "en") safeWrite(LANG_KEY, data.lang);
    return { mode, ...summary(data) };
  }

  window.TWIFABackup = {
    FORMAT,
    VERSION,
    collect,
    parse,
    summary,
    apply,
  };
})();
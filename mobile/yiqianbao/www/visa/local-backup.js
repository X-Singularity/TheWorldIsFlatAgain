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
  const ID_RE = /^[a-z0-9_-]{1,40}$/i;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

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

    const lang = data.lang === "zh" || data.lang === "en" ? data.lang : "";
    return {
      format: FORMAT,
      version: VERSION,
      exported_at: typeof data.exported_at === "string" ? data.exported_at : "",
      checklists,
      timelines,
      my,
      lang,
    };
  }

  function summary(backup) {
    const checklists = backup && backup.checklists ? backup.checklists : {};
    const timelines = backup && backup.timelines ? backup.timelines : {};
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
    };
  }

  function apply(raw, mode = "merge") {
    if (mode !== "merge" && mode !== "replace") throw new Error("invalid-mode");
    const data = parse(raw);
    if (mode === "replace") {
      for (const key of allKeys()) {
        if (key.startsWith(CHECK_PREFIX) || key.startsWith(TIMELINE_PREFIX) || key === MY_KEY) safeRemove(key);
      }
      for (const [id, list] of Object.entries(data.checklists)) {
        if (list.length) safeWrite(CHECK_PREFIX + id, JSON.stringify(list));
      }
      for (const [id, tl] of Object.entries(data.timelines)) {
        safeWrite(TIMELINE_PREFIX + id, JSON.stringify(tl));
      }
      if (data.my.length) safeWrite(MY_KEY, JSON.stringify(data.my));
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

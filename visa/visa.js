// Visa application guides: static data + client-side language and guide switcher.
// General information only; every guide links to official sources.
(() => {
  "use strict";

  const KEY = "usaciv.lang";
  const CHECK_PREFIX = "twifa.checklist.v1.";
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
    extended: { zh: "扩展资料", en: "Further reading" },
    eligibility: { zh: "适用人群与基本条件", en: "Who can apply and basic requirements" },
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
    planCta: { zh: "按本地区做留学/移民规划自测 →", en: "Run the study/migration planning check for this region →" },
    region: { zh: "打开该地区地图 →", en: "Open the region map →" },
    loading: { zh: "加载中…", en: "Loading…" },
    error: { zh: "签证指南加载失败，请稍后重试。", en: "Could not load the visa guides. Please try again later." },
    missing: { zh: "暂无内容", en: "No guide content yet." },
  };

  const langButton = document.getElementById("lang");
  const disclaimerEl = document.getElementById("disclaimer");
  const listEl = document.getElementById("guide-list");
  const guideEl = document.getElementById("guide");
  const state = { data: null, universities: null, guideId: null };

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
  function pickText(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.zh || obj.en || "";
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

  function applyStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh]")) {
      el.textContent = lang === "zh" ? (el.dataset.zh || "") : (el.dataset.en || "");
    }
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    if (state.data) {
      disclaimerEl.textContent = lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en;
    }
  }

  function renderList() {
    listEl.textContent = "";
    for (const g of state.data.guides) {
      const button = node("button", "guide-btn");
      button.type = "button";
      button.setAttribute("role", "listitem");
      button.dataset.guide = g.id;
      button.setAttribute("aria-current", g.id === state.guideId ? "true" : "false");
      button.append(
        node("span", "gb-title", guideTitle(g)),
        node("span", "gb-sub", guideSub(g)),
      );
      button.addEventListener("click", () => selectGuide(g.id));
      listEl.append(button);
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
    guideEl.append(head, node("p", "form-note-inline", L("checklistNote")));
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
      node("p", "g-summary", g[`summary_${zh()}`] || g.summary_zh || ""),
    );

    const planLink = node("a", "official-link plan-link", L("planCta"));
    planLink.href = `plan.html?region=${encodeURIComponent(g.id)}${lang === "en" ? "&lang=en" : ""}`;
    guideEl.append(node("p", "guide-actions"), planLink);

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
        const a = node("a", "official-link extended-link", link[`label_${zh()}`] || link.label_zh || link.url);
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        links.append(a);
      }
      guideEl.append(links);
    }

    if (Array.isArray(g.eligibility) && g.eligibility.length) {
      guideEl.append(node("h3", "", L("eligibility")));
      const ul = node("ul", "eligibility-list");
      for (const item of g.eligibility) ul.append(node("li", "", pickText(item)));
      guideEl.append(ul);
    }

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

    renderDocuments(g);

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
    if (state.data) {
      renderList();
      renderGuide();
    }
  }

  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));

  function init(data, universities) {
    state.data = data;
    state.universities = universities;
    const requested = qp.get("guide");
    state.guideId = data.guides.some((g) => g.id === requested)
      ? requested
      : (data.guides[0] && data.guides[0].id) || null;
    applyStatic();
    renderList();
    renderGuide();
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

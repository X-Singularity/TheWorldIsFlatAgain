// Visa application guides: static data + client-side language and guide switcher.
// General information only; every guide links to official sources.
(() => {
  "use strict";

  const KEY = "usaciv.lang";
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
    types: { zh: "常见签证类别", en: "Common visa categories" },
    steps: { zh: "办理步骤", en: "Application steps" },
    documents: { zh: "材料清单", en: "Document checklist" },
    notes: { zh: "注意事项", en: "Important notes" },
    region: { zh: "打开该地区地图 →", en: "Open the region map →" },
    loading: { zh: "加载中…", en: "Loading…" },
    error: { zh: "签证指南加载失败，请稍后重试。", en: "Could not load the visa guides. Please try again later." },
    missing: { zh: "暂无内容", en: "No guide content yet." },
  };

  const langButton = document.getElementById("lang");
  const disclaimerEl = document.getElementById("disclaimer");
  const listEl = document.getElementById("guide-list");
  const guideEl = document.getElementById("guide");
  const state = { data: null, guideId: null };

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
        const li = node("li");
        li.append(
          node("strong", "", step[`title_${zh()}`] || step.title_zh || ""),
          node("span", "", step[`detail_${zh()}`] || step.detail_zh || ""),
        );
        ol.append(li);
      }
      guideEl.append(ol);
    }

    if (Array.isArray(g.documents) && g.documents.length) {
      guideEl.append(node("h3", "", L("documents")));
      const ul = node("ul", "doc-list");
      for (const doc of g.documents) {
        const li = node("li");
        li.append(
          node("b", "", doc[`name_${zh()}`] || doc.name_zh || ""),
          node("span", "", doc[`detail_${zh()}`] || doc.detail_zh || ""),
        );
        ul.append(li);
      }
      guideEl.append(ul);
    }

    if (Array.isArray(g.notes) && g.notes.length) {
      guideEl.append(node("h3", "", L("notes")));
      const ul = node("ul", "notes");
      for (const note of g.notes) {
        ul.append(node("li", "", note[zh()] || note.zh || note.en || ""));
      }
      guideEl.append(ul);
    }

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

  function init(data) {
    state.data = data;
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
  fetch("data/guides.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(init)
    .catch(() => {
      guideEl.textContent = "";
      guideEl.append(node("p", "guide-loading", L("error")));
    });
})();

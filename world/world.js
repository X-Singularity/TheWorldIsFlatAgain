// World overview: render the pre-projected Natural Earth paths and link each
// country to its regional visualizer. No mapping library and no network calls
// beyond the committed data file.
(() => {
  "use strict";

  const COLORS = {
    us: "#7fae62",
    ca: "#6aa7b8",
    uk: "#7a8fd0",
    eu: "#9b7fc4",
    eur: "#b39ac7",
    au: "#8fbf6f",
    nz: "#79b58c",
    pac: "#6fb3b0",
    jp: "#d27f8c",
    kr: "#c98aa8",
    hkmotw: "#8d7f7f",
    china: "#c56b4a",
    lac: "#c98a4b",
    me: "#d1a04f",
    sea: "#6fb387",
    rus: "#8fa3b8",
    sas: "#d6b45a",
    afr: "#b07f52",
    cas: "#a6a45f",
    mng: "#8e9f5b",
    other: "#3c4d5c",
  };
  const SVG_NS = "http://www.w3.org/2000/svg";
  const KEY = "usaciv.lang";
  const MAX_ZOOM = 8;
  const qp = new URLSearchParams(location.search).get("lang");
  const stored = localStorage.getItem(KEY);
  let lang = qp === "zh" || qp === "en" ? qp : stored === "zh" || stored === "en" ? stored : "zh";
  if (qp === "zh" || qp === "en") localStorage.setItem(KEY, qp);

  const state = {
    data: null,
    guideUpdates: {},
    countries: [],
    search: [],
    results: [],
    activeResult: -1,
    selected: null,
    view: { k: 1, tx: 0, ty: 0 },
    vb: { x: 0, y: 0, w: 1000, h: 520 },
    suppressClick: false,
  };
  const svg = document.getElementById("world");
  const group = document.getElementById("countries");
  const mapWrap = document.getElementById("map-wrap");
  const legend = document.getElementById("legend");
  const tip = document.getElementById("tip");
  const status = document.getElementById("status");
  const count = document.getElementById("count");
  const langButton = document.getElementById("lang");
  const searchInput = document.getElementById("country-search");
  const searchResults = document.getElementById("search-results");
  const searchBox = searchInput.closest(".search");
  const selection = document.getElementById("selection");
  const zoomIn = document.getElementById("zoom-in");
  const zoomOut = document.getElementById("zoom-out");
  const zoomReset = document.getElementById("zoom-reset");

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };

  function compact(n) {
    if (!n) return "—";
    const units =
      lang === "zh"
        ? [[1e12, "万亿"], [1e8, "亿"], [1e4, "万"]]
        : [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
    for (const [size, suffix] of units) {
      if (n >= size) return (n / size).toFixed(1).replace(/\.0$/, "") + suffix;
    }
    return n.toLocaleString(lang === "zh" ? "zh-CN" : "en-US");
  }

  function regionTitle(region, data = state.data) {
    const match = data && data.regions.find((r) => r.id === region);
    if (match) return lang === "zh" ? match.title_zh : match.title;
    return lang === "zh" ? "暂无区域站点" : "No regional map";
  }

  function regionInfo(region) {
    const match = state.data && state.data.regions.find((r) => r.id === region);
    return match || null;
  }

  function regionPaused(region) {
    return !!regionInfo(region)?.paused;
  }

  function extractDate(text) {
    const match = String(text || "").match(/\d{4}-\d{2}-\d{2}/);
    return match ? match[0] : "";
  }

  function parseGuideUpdates(payload) {
    const updates = {};
    if (!payload || !Array.isArray(payload.guides)) return updates;
    for (const guide of payload.guides) {
      if (!guide || !guide.region_id) continue;
      const date =
        extractDate(guide.updated_zh) ||
        extractDate(guide.updated_en) ||
        extractDate(payload.updated);
      if (date) updates[guide.region_id] = date;
    }
    return updates;
  }

  function guideUpdated(region) {
    return state.guideUpdates[region] || "";
  }

  function updatedLabel(date) {
    return lang === "zh" ? `指南更新 ${date}` : `Guide updated ${date}`;
  }

  function countryName(country) {
    return lang === "zh" ? country.name_zh || country.name : country.name;
  }

  function updateCount() {
    if (!state.data) return;
    const d = state.data;
    count.textContent =
      lang === "zh"
        ? `${d.countries.length} 个国家 · ${d.regions.length} 个区域`
        : `${d.countries.length} countries · ${d.regions.length} regions`;
  }

  // ── viewport ───────────────────────────────────────────────────────────────
  function clampView(k, tx, ty) {
    const { w, h } = state.vb;
    const nk = Math.max(1, Math.min(MAX_ZOOM, k));
    if (nk <= 1.0001) return { k: 1, tx: 0, ty: 0 };
    return {
      k: nk,
      tx: Math.min(0, Math.max(w * (1 - nk), tx)),
      ty: Math.min(0, Math.max(h * (1 - nk), ty)),
    };
  }

  function updateControls() {
    const { k, tx, ty } = state.view;
    zoomIn.disabled = !state.data || k >= MAX_ZOOM - 0.01;
    zoomOut.disabled = !state.data || k <= 1.001;
    zoomReset.disabled =
      !state.data || (k <= 1.001 && Math.abs(tx) < 0.5 && Math.abs(ty) < 0.5);
  }

  function applyView() {
    const { k, tx, ty } = state.view;
    group.setAttribute(
      "transform",
      `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})`,
    );
    svg.classList.toggle("zoomed", k > 1.001);
    updateControls();
  }

  function clientToSvg(event) {
    const rect = svg.getBoundingClientRect();
    const vb = state.vb;
    return {
      x: vb.x + ((event.clientX - rect.left) * vb.w) / Math.max(1, rect.width),
      y: vb.y + ((event.clientY - rect.top) * vb.h) / Math.max(1, rect.height),
    };
  }

  function zoomAt(point, factor) {
    if (!state.data) return;
    const v = state.view;
    const k2 = Math.max(1, Math.min(MAX_ZOOM, v.k * factor));
    if (Math.abs(k2 - v.k) < 0.0001) return;
    const scale = k2 / v.k;
    state.view = clampView(
      k2,
      point.x - (point.x - v.tx) * scale,
      point.y - (point.y - v.ty) * scale,
    );
    applyView();
  }

  function resetView() {
    state.view = { k: 1, tx: 0, ty: 0 };
    applyView();
    clearSelection();
    closeSearch();
    searchInput.value = "";
    hideTip();
  }

  // ── selection and search ───────────────────────────────────────────────────
  function clearSelection() {
    state.selected = null;
    for (const entry of state.countries) entry.path.classList.remove("selected");
    selection.hidden = true;
    selection.textContent = "";
  }

  function setSelected(country) {
    state.selected = country;
    for (const entry of state.countries) {
      entry.path.classList.toggle("selected", entry.country === country);
    }
    selection.textContent = "";
    selection.hidden = false;
    const name = node("strong", "sel-name", countryName(country));
    const region = node("span", "sel-region", regionTitle(country.region));
    selection.append(name, region);
    const updated = guideUpdated(country.region);
    if (updated) selection.append(node("span", "sel-updated", updatedLabel(updated)));
    if (country.region !== "other" && !regionPaused(country.region)) {
      const link = node("a", "sel-link", lang === "zh" ? "打开区域 →" : "Open region →");
      link.href = `../${country.region}/`;
      selection.append(link);
    } else if (regionPaused(country.region)) {
      selection.append(node("span", "sel-paused", lang === "zh" ? "暂停上线" : "Paused"));
    }
  }

  function focusCountry(country) {
    const entry = state.countries.find((item) => item.country === country);
    if (!entry) return;
    let box = null;
    try {
      box = entry.path.getBBox();
    } catch {
      box = null;
    }
    const { w, h } = state.vb;
    if (box && box.width > 0.2 && box.height > 0.2) {
      const k = Math.min(
        6,
        Math.max(
          1.2,
          Math.min(w / (box.width * 1.8), h / (box.height * 1.8)),
        ),
      );
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      state.view = clampView(k, w / 2 - cx * k, h / 2 - cy * k);
    }
    applyView();
    setSelected(country);
    hideTip();
  }

  function normalizeText(value) {
    return (value || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9一-鿿]+/g, " ")
      .trim();
  }

  function buildSearchIndex() {
    const data = state.data;
    if (!data) return;
    const byRegion = new Map(data.regions.map((region) => [region.id, region]));
    state.search = data.countries.map((country) => {
      const region = byRegion.get(country.region);
      const text = [
        country.name,
        country.name_zh,
        country.iso,
        country.region,
        region && region.title,
        region && region.title_zh,
      ]
        .filter(Boolean)
        .map(normalizeText)
        .join(" ");
      return { country, text };
    });
  }

  function closeSearch() {
    searchResults.hidden = true;
    searchResults.textContent = "";
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.removeAttribute("aria-activedescendant");
    state.results = [];
    state.activeResult = -1;
  }

  function updateActiveResult(index) {
    state.activeResult = index;
    const buttons = [...searchResults.querySelectorAll(".search-result")];
    buttons.forEach((button, i) => {
      button.classList.toggle("active", i === index);
      button.setAttribute("aria-selected", i === index ? "true" : "false");
    });
    if (index >= 0) {
      searchInput.setAttribute("aria-activedescendant", `search-result-${index}`);
    } else {
      searchInput.removeAttribute("aria-activedescendant");
    }
  }

  function renderSearchResults(matches) {
    searchResults.textContent = "";
    state.results = matches;
    state.activeResult = -1;
    searchResults.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    if (!matches.length) {
      searchResults.append(
        node(
          "p",
          "search-empty",
          lang === "zh" ? "没有匹配的国家或区域" : "No matching country or region",
        ),
      );
      return;
    }
    matches.forEach((match, index) => {
      const button = node("button", "search-result");
      button.type = "button";
      button.id = `search-result-${index}`;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", "false");
      button.append(
        node("span", "sr-name", countryName(match.country)),
        node("span", "sr-region", regionTitle(match.country.region)),
      );
      button.addEventListener("pointerdown", (event) => event.preventDefault());
      button.addEventListener("click", () => {
        focusCountry(state.results[index].country);
        searchInput.value = countryName(state.results[index].country);
        closeSearch();
      });
      searchResults.append(button);
    });
  }

  function runSearch() {
    const query = normalizeText(searchInput.value);
    if (!query) {
      closeSearch();
      return;
    }
    const matches = state.search
      .filter((item) => item.text.includes(query))
      .slice(0, 8);
    renderSearchResults(matches);
  }

  function selectActiveResult() {
    if (state.activeResult >= 0 && state.results[state.activeResult]) {
      const country = state.results[state.activeResult].country;
      focusCountry(country);
      searchInput.value = countryName(country);
      closeSearch();
      return;
    }
    if (state.results[0]) {
      const country = state.results[0].country;
      focusCountry(country);
      searchInput.value = countryName(country);
      closeSearch();
    }
  }

  // ── legend and highlighting ───────────────────────────────────────────────
  function highlightRegion(region) {
    for (const entry of state.countries) {
      const match = !!region && entry.country.region === region;
      entry.path.classList.toggle("hl", match);
      entry.path.classList.toggle("dim", !!region && !match);
    }
  }

  function clearHighlight() {
    for (const entry of state.countries) {
      entry.path.classList.remove("hl", "dim");
    }
  }

  function renderLegend() {
    const data = state.data;
    if (!data) return;
    legend.textContent = "";
    for (const region of data.regions) {
      const item = node(region.paused ? "div" : "a", "legend-item" + (region.paused ? " paused" : ""));
      if (!region.paused) item.href = region.href;
      item.title = lang === "zh" ? region.title_zh : region.title;
      const sw = node("span", "sw");
      sw.style.background = COLORS[region.id] || COLORS.other;
      const title = node("span", "lg-title", lang === "zh" ? region.title_zh : region.title);
      const main = node("span", "lg-main");
      main.append(title);
      const updated = guideUpdated(region.id);
      if (updated) main.append(node("span", "lg-updated", updatedLabel(updated)));
      const n = node("span", "lg-count", `${region.countries} · ${compact(region.population)}`);
      item.append(sw, main, n);
      item.addEventListener("pointerenter", () => highlightRegion(region.id));
      item.addEventListener("pointerleave", clearHighlight);
      if (region.paused) {
        item.addEventListener("click", () => highlightRegion(region.id));
      } else {
        item.addEventListener("focus", () => highlightRegion(region.id));
        item.addEventListener("blur", clearHighlight);
      }
      legend.append(item);
    }
    if (data.other) {
      const item = node("div", "legend-item other");
      const sw = node("span", "sw");
      sw.style.background = COLORS.other;
      const title = node("span", "lg-title", lang === "zh" ? "无区域站点" : "No regional map");
      item.append(sw, title, node("span", "lg-count", String(data.other)));
      legend.append(item);
    }
  }

  // ── tooltip / language ────────────────────────────────────────────────────
  function hideTip() {
    tip.hidden = true;
  }

  function showTip(event, country, data) {
    if (drag || pinch) return;
    const population = country.population ? compact(country.population) : "";
    const lines = [countryName(country), regionTitle(country.region, data)];
    if (population) lines[1] += ` · ${population}`;
    const updated = guideUpdated(country.region);
    if (updated) lines.push(updatedLabel(updated));
    tip.textContent = lines.join("\n");
    tip.hidden = false;
    const pad = 14;
    let x = event.clientX + pad;
    let y = event.clientY + pad;
    const rect = tip.getBoundingClientRect();
    if (x + rect.width > innerWidth - 8) x = event.clientX - rect.width - pad;
    if (y + rect.height > innerHeight - 8) y = event.clientY - rect.height - pad;
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }

  function applyLang() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh][data-en]")) {
      el.textContent = lang === "zh" ? el.dataset.zh : el.dataset.en;
    }
    for (const el of document.querySelectorAll("[data-zh-title][data-en-title]")) {
      const label = lang === "zh" ? el.dataset.zhTitle : el.dataset.enTitle;
      el.title = label;
      el.setAttribute("aria-label", label);
    }
    for (const el of document.querySelectorAll("[data-zh-aria][data-en-aria]")) {
      el.setAttribute("aria-label", lang === "zh" ? el.dataset.zhAria : el.dataset.enAria);
    }
    searchInput.placeholder =
      lang === "zh" ? searchInput.dataset.zhPlaceholder : searchInput.dataset.enPlaceholder;
    for (const el of document.querySelectorAll("[data-zh-placeholder][data-en-placeholder]")) {
      el.placeholder = lang === "zh" ? el.dataset.zhPlaceholder : el.dataset.enPlaceholder;
    }
    langButton.textContent = lang === "zh" ? "EN" : "中";
    const label = lang === "zh" ? "Switch to English" : "切换到中文";
    langButton.title = label;
    langButton.setAttribute("aria-label", label);
    document.title =
      lang === "zh" ? "世界总图 — TheWorldIsFlatAgain" : "World overview — TheWorldIsFlatAgain";
    closeSearch();
    if (state.selected) {
      setSelected(state.selected);
      searchInput.value = countryName(state.selected);
    }
    updateCount();
    renderLegend();
    hideTip();
  }

  // ── rendering ─────────────────────────────────────────────────────────────
  function render(data, guides) {
    state.data = data;
    state.guideUpdates = parseGuideUpdates(guides);
    const parts = (data.viewBox || "0 0 1000 520").split(/\s+/).map(Number);
    state.vb = {
      x: parts[0] || 0,
      y: parts[1] || 0,
      w: parts[2] || 1000,
      h: parts[3] || 520,
    };
    svg.setAttribute("viewBox", data.viewBox || "0 0 1000 520");
    state.countries = [];
    group.textContent = "";
    for (const country of data.countries) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", country.path);
      path.setAttribute("class", "country");
      path.setAttribute("aria-hidden", "true");
      path.dataset.region = country.region;
      path.style.fill = COLORS[country.region] || COLORS.other;
      if (country.region !== "other" && !regionPaused(country.region)) {
        path.classList.add("linked");
        path.addEventListener("click", () => {
          if (state.suppressClick) {
            state.suppressClick = false;
            return;
          }
          location.assign(`../${country.region}/`);
        });
      }
      path.addEventListener("pointerenter", (event) => showTip(event, country, data));
      path.addEventListener("pointermove", (event) => showTip(event, country, data));
      path.addEventListener("pointerleave", hideTip);
      group.append(path);
      state.countries.push({ country, path });
    }
    resetView();
    buildSearchIndex();
    status.hidden = true;
    applyLang();
    updateControls();
  }

  function fail(error) {
    status.hidden = false;
    status.classList.add("error");
    status.textContent = "";
    status.append(
      node(
        "span",
        null,
        lang === "zh"
          ? `世界数据加载失败：${error.message} `
          : `Could not load the world data: ${error.message} `,
      ),
    );
    const retry = node("button", "retry", lang === "zh" ? "重试" : "Retry");
    retry.type = "button";
    retry.addEventListener("click", load);
    status.append(retry);
    updateControls();
  }

  function load() {
    status.hidden = false;
    status.classList.remove("error");
    status.textContent = lang === "zh" ? "加载世界数据…" : "Loading world data…";
    Promise.all([
      fetch("data/world.json").then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      }),
      fetch("../visa/data/guides.json")
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null),
    ])
      .then(([world, guides]) => render(world, guides))
      .catch(fail);
  }

  // ── map interactions ──────────────────────────────────────────────────────
  let drag = null;
  let pinch = null;
  const pointers = new Map();

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!state.data) return;
    state.suppressClick = false;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    try {
      svg.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    if (pointers.size === 1) {
      const p = clientToSvg(event);
      drag = { x: p.x, y: p.y, tx: state.view.tx, ty: state.view.ty, moved: false };
      pinch = null;
      mapWrap.classList.add("dragging");
    } else if (pointers.size === 2) {
      drag = null;
      const values = [...pointers.values()];
      const a = clientToSvg(values[0]);
      const b = clientToSvg(values[1]);
      pinch = {
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        view: { ...state.view },
      };
      mapWrap.classList.add("dragging");
    }
  }

  function onPointerMove(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2 && pinch) {
      const values = [...pointers.values()].slice(0, 2);
      const a = clientToSvg(values[0]);
      const b = clientToSvg(values[1]);
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const distance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const factor = distance / pinch.distance;
      const k = pinch.view.k * factor;
      const scale = k / pinch.view.k;
      state.view = clampView(
        k,
        center.x - (pinch.center.x - pinch.view.tx) * scale,
        center.y - (pinch.center.y - pinch.view.ty) * scale,
      );
      pinch.moved = true;
      applyView();
      hideTip();
      return;
    }
    if (pointers.size === 1 && drag) {
      const p = clientToSvg(event);
      const dx = p.x - drag.x;
      const dy = p.y - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 1.5) drag.moved = true;
      state.view = clampView(state.view.k, drag.tx + dx, drag.ty + dy);
      applyView();
      hideTip();
    }
  }

  function onPointerUp(event) {
    if (!pointers.has(event.pointerId)) return;
    const wasGesture = (drag && drag.moved) || (pinch && pinch.moved);
    pointers.delete(event.pointerId);
    if (wasGesture) {
      state.suppressClick = true;
      setTimeout(() => {
        state.suppressClick = false;
      }, 120);
    }
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) {
      drag = null;
      mapWrap.classList.remove("dragging");
    }
  }

  svg.addEventListener("pointerdown", onPointerDown);
  svg.addEventListener("pointermove", onPointerMove);
  svg.addEventListener("pointerup", onPointerUp);
  svg.addEventListener("pointercancel", onPointerUp);
  svg.addEventListener(
    "wheel",
    (event) => {
      if (!state.data) return;
      event.preventDefault();
      zoomAt(clientToSvg(event), Math.exp(-event.deltaY * 0.0012));
      hideTip();
    },
    { passive: false },
  );
  svg.addEventListener("dblclick", (event) => {
    event.preventDefault();
    zoomAt(clientToSvg(event), 1.6);
  });
  zoomIn.addEventListener("click", () => {
    const { w, h } = state.vb;
    zoomAt({ x: w / 2, y: h / 2 }, 1.4);
  });
  zoomOut.addEventListener("click", () => {
    const { w, h } = state.vb;
    zoomAt({ x: w / 2, y: h / 2 }, 1 / 1.4);
  });
  zoomReset.addEventListener("click", resetView);

  searchInput.addEventListener("input", runSearch);
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (searchResults.hidden) runSearch();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const total = state.results.length;
      if (!total) return;
      const next =
        state.activeResult < 0
          ? direction > 0
            ? 0
            : total - 1
          : (state.activeResult + direction + total) % total;
      updateActiveResult(next);
    } else if (event.key === "Enter") {
      event.preventDefault();
      selectActiveResult();
    } else if (event.key === "Escape") {
      closeSearch();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (searchBox && !searchBox.contains(event.target)) closeSearch();
  });

  langButton.addEventListener("click", () => {
    lang = lang === "zh" ? "en" : "zh";
    localStorage.setItem(KEY, lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    applyLang();
    if (!state.data) load();
  });

  load();
})();

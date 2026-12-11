// World overview: render the pre-projected Natural Earth paths and link each
// country to its regional visualizer. No mapping library and no network calls
// beyond the committed data file.
(() => {
  "use strict";

  const COLORS = {
    us: "#7fae62",
    na: "#5f9ea8",
    lac: "#c98a4b",
    eu: "#9b7fc4",
    uk: "#7a8fd0",
    me: "#d1a04f",
    sea: "#6fb387",
    jpkr: "#d27f8c",
    anz: "#8fbf6f",
    rus: "#8fa3b8",
    sas: "#d6b45a",
    afr: "#b07f52",
    cas: "#a6a45f",
    mng: "#8e9f5b",
    china: "#c56b4a",
    other: "#3c4d5c",
  };
  const SVG_NS = "http://www.w3.org/2000/svg";
  const KEY = "usaciv.lang";
  const qp = new URLSearchParams(location.search).get("lang");
  const stored = localStorage.getItem(KEY);
  let lang = qp === "zh" || qp === "en" ? qp : stored === "zh" || stored === "en" ? stored : "zh";
  if (qp === "zh" || qp === "en") localStorage.setItem(KEY, qp);

  const state = { data: null };
  const svg = document.getElementById("world");
  const group = document.getElementById("countries");
  const legend = document.getElementById("legend");
  const tip = document.getElementById("tip");
  const status = document.getElementById("status");
  const count = document.getElementById("count");
  const langButton = document.getElementById("lang");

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

  function regionTitle(region, data) {
    const match = data.regions.find((r) => r.id === region);
    if (match) return lang === "zh" ? match.title_zh : match.title;
    return lang === "zh" ? "暂无区域站点" : "No regional map";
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

  function renderLegend() {
    const data = state.data;
    if (!data) return;
    legend.textContent = "";
    for (const region of data.regions) {
      const item = node("a", "legend-item");
      item.href = region.href;
      item.title = lang === "zh" ? region.title_zh : region.title;
      const sw = node("span", "sw");
      sw.style.background = COLORS[region.id] || COLORS.other;
      const title = node("span", "lg-title", lang === "zh" ? region.title_zh : region.title);
      const n = node(
        "span",
        "lg-count",
        `${region.countries} · ${compact(region.population)}`,
      );
      item.append(sw, title, n);
      legend.append(item);
    }
    if (data.other) {
      const item = node("div", "legend-item other");
      const sw = node("span", "sw");
      sw.style.background = COLORS.other;
      const title = node(
        "span",
        "lg-title",
        lang === "zh" ? "无区域站点" : "No regional map",
      );
      item.append(sw, title, node("span", "lg-count", String(data.other)));
      legend.append(item);
    }
  }

  function applyLang() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh][data-en]")) {
      el.textContent = lang === "zh" ? el.dataset.zh : el.dataset.en;
    }
    langButton.textContent = lang === "zh" ? "EN" : "中";
    const label = lang === "zh" ? "Switch to English" : "切换到中文";
    langButton.title = label;
    langButton.setAttribute("aria-label", label);
    document.title =
      lang === "zh" ? "世界总图 — TheWorldIsFlatAgain" : "World overview — TheWorldIsFlatAgain";
    updateCount();
    renderLegend();
    hideTip();
  }

  function hideTip() {
    tip.hidden = true;
  }

  function showTip(event, country, data) {
    const population = country.population ? compact(country.population) : "";
    const lines = [countryName(country), regionTitle(country.region, data)];
    if (population) lines[1] += ` · ${population}`;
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

  function openRegion(country) {
    if (country.region === "other") return;
    location.assign(`../${country.region}/`);
  }

  function render(data) {
    state.data = data;
    svg.setAttribute("viewBox", data.viewBox || "0 0 1000 520");
    group.textContent = "";
    for (const country of data.countries) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", country.path);
      path.setAttribute("class", "country");
      path.setAttribute("aria-hidden", "true");
      path.dataset.region = country.region;
      path.style.fill = COLORS[country.region] || COLORS.other;
      if (country.region !== "other") {
        path.classList.add("linked");
        path.addEventListener("click", () => openRegion(country));
      }
      path.addEventListener("pointerenter", (event) => showTip(event, country, data));
      path.addEventListener("pointermove", (event) => showTip(event, country, data));
      path.addEventListener("pointerleave", hideTip);
      group.append(path);
    }
    status.hidden = true;
    applyLang();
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
  }

  function load() {
    status.hidden = false;
    status.classList.remove("error");
    status.textContent = lang === "zh" ? "加载世界数据…" : "Loading world data…";
    fetch("data/world.json")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(render)
      .catch(fail);
  }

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

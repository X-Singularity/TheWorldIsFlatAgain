// Bilingual names for the regional pages.
//
// 1. Set the top-bar region name from the data-zh / data-en attributes the site
//    assembler adds to .brand-text.
// 2. When the page is in English (?lang=en or the stored preference), wrap fetch
//    so the JSON the app loads carries English names in the fields it reads:
//    `name`, `full` and `description` are swapped from `*_en`.
//
// The default data already carries Chinese names, so zh mode does not intercept.
(() => {
  "use strict";

  const KEY = "usaciv.lang";
  const qp = new URLSearchParams(location.search).get("lang");
  const stored = localStorage.getItem(KEY);
  const lang = qp === "en" || qp === "zh" ? qp : stored === "en" ? "en" : "zh";

  for (const el of document.querySelectorAll("[data-zh][data-en]")) {
    const text = lang === "en" ? el.dataset.en : el.dataset.zh;
    if (text) el.textContent = text;
  }

  // Cache data, scripts, styles and images for repeat visits and offline use.
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // Slow or failed data loads: the app removes #loading once it starts.
  const loading = document.getElementById("loading");
  if (loading) {
    window.addEventListener("unhandledrejection", () => {
      if (!loading.isConnected) return;
      loading.textContent = "Could not load the map data. ";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Retry";
      retry.addEventListener("click", () => location.reload());
      const zh = document.createElement("span");
      zh.lang = "zh";
      zh.textContent = "地图数据加载失败，请检查网络后重试。";
      loading.append(retry, document.createElement("br"), zh);
    });
    setTimeout(() => {
      if (loading.isConnected) {
        const slow = document.createElement("span");
        slow.className = "loading-slow";
        slow.textContent = " Still loading… 仍在加载…";
        loading.append(slow);
      }
    }, 15000);
  }

  if (lang !== "en") return;

  const apply = (value) => {
    if (!value) return;
    if (Array.isArray(value)) {
      for (const item of value) apply(item);
      return;
    }
    if (typeof value !== "object") return;
    if (value.name_en !== undefined) value.name = value.name_en;
    if (value.full_en !== undefined) value.full = value.full_en;
    if (value.description_en !== undefined) value.description = value.description_en;
    if (value.label_en !== undefined) value.label = value.label_en;
    if (value.vintage_en !== undefined) value.vintage = value.vintage_en;
    if (value.gdp_vintage_en !== undefined) value.gdp_vintage = value.gdp_vintage_en;
    if (value.used_for_en !== undefined) value.used_for = value.used_for_en;
    for (const key of ["states", "lenses", "groups", "cities", "countries", "yields", "industries"]) {
      const child = value[key];
      if (child && typeof child === "object") apply(child);
    }
  };

  const dataURL = /(?:^|\/)data\/[a-z0-9_-]+\.json(?:[?#]|$)/;
  const worldURL = /(?:^|\/)world\.json(?:[?#]|$)/;
  const original = window.fetch;

  window.fetch = async function (input, init) {
    const response = await original(input, init);
    let url = "";
    try {
      url = typeof input === "string" ? input : input.url || "";
    } catch (err) {
      /* ignore */
    }
    if (!dataURL.test(url) || !response.ok) return response;
    try {
      const data = await response.clone().json();
      if (worldURL.test(url)) apply(data.states);
      else apply(data);
      return new Response(JSON.stringify(data), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    } catch (err) {
      return response;
    }
  };
})();

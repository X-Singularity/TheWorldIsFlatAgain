// China's compliance-oriented view: the official Tianditu basemap only.
// No project geometry, boundaries or hex data is drawn here.
//
// The browser key is injected at site-build time into config.js (from the
// TIANDITU_KEY GitHub Actions secret). It is never committed.
(() => {
  "use strict";

  const API = "https://api.tianditu.gov.cn/api?v=4.0&tk=";
  const KEY = (window.TIANDITU_KEY || "").trim();
  const KEY_NAME = "usaciv.lang";
  const qp = new URLSearchParams(location.search).get("lang");
  const stored = localStorage.getItem(KEY_NAME);
  let lang = qp === "zh" || qp === "en" ? qp : stored === "zh" || stored === "en" ? stored : "zh";
  if (qp === "zh" || qp === "en") localStorage.setItem(KEY_NAME, qp);

  const mapEl = document.getElementById("map");
  const status = document.getElementById("status");
  const fallback = document.getElementById("fallback");
  const fallbackTitle = document.getElementById("fallback-title");
  const fallbackHint = document.getElementById("fallback-hint");
  const langButton = document.getElementById("lang");
  let fallbackMode = "missing";
  let settled = false;

  const pick = (zh, en) => (lang === "zh" ? zh : en);

  function updateFallbackText() {
    if (fallbackMode === "error") {
      fallbackTitle.textContent = pick(
        "天地图底图加载失败",
        "Could not load the Tianditu basemap",
      );
      fallbackHint.textContent = pick(
        "请检查网络、天地图浏览器 Key 的权限与来源限制，或在天地图官网查看。",
        "Check the network, the browser key's permissions and referer restriction, or open the official Tianditu site.",
      );
    } else {
      fallbackTitle.textContent = pick(
        "未配置天地图浏览器 Key",
        "Tianditu browser key not configured",
      );
      fallbackHint.textContent = pick(
        "维护者需在 GitHub Actions Secret 中设置 TIANDITU_KEY（浏览器端 Key，限制来源为 x-singularity.github.io），重新构建后此页会加载官方底图。",
        "Maintainers must set TIANDITU_KEY in a GitHub Actions secret (a browser key restricted to x-singularity.github.io), then rebuild to load the official basemap.",
      );
    }
  }

  function showFallback(mode) {
    fallbackMode = mode;
    settled = true;
    status.hidden = true;
    mapEl.hidden = true;
    fallback.hidden = false;
    updateFallbackText();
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
    document.title = pick(
      "中国 · 官方天地图底图 — TheWorldIsFlatAgain",
      "China · official Tianditu basemap — TheWorldIsFlatAgain",
    );
    if (!fallback.hidden) updateFallbackText();
  }

  function addControls(map) {
    for (const name of ["Zoom", "Scale"]) {
      try {
        const Control = window.T && window.T.Control && window.T.Control[name];
        if (Control) map.addControl(new Control());
      } catch {
        // Controls are optional; the map still pans and zooms.
      }
    }
  }

  function initMap() {
    if (!window.T) {
      showFallback("error");
      return;
    }
    try {
      status.hidden = true;
      fallback.hidden = true;
      mapEl.hidden = false;
      const map = new T.Map("map");
      map.centerAndZoom(new T.LngLat(104, 35), 4);
      if (typeof map.enableScrollWheelZoom === "function") map.enableScrollWheelZoom();
      map.addLayer(new T.TileLayer("vec_w"));
      map.addLayer(new T.TileLayer("cva_w"));
      addControls(map);
      settled = true;
    } catch {
      showFallback("error");
    }
  }

  function load() {
    if (!KEY) {
      showFallback("missing");
      return;
    }
    status.hidden = false;
    const script = document.createElement("script");
    script.src = API + encodeURIComponent(KEY);
    script.async = true;
    script.onload = () => {
      try {
        initMap();
      } catch {
        showFallback("error");
      }
    };
    script.onerror = () => showFallback("error");
    document.head.append(script);
    setTimeout(() => {
      if (!settled) showFallback("error");
    }, 12000);
  }

  langButton.addEventListener("click", () => {
    lang = lang === "zh" ? "en" : "zh";
    localStorage.setItem(KEY_NAME, lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    applyLang();
  });

  applyLang();
  load();
})();

// Local-only study / migration planning self-check. No answers leave the page.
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
    your: { zh: "你的情况", en: "Your situation" },
    results: { zh: "建议路径", en: "Suggested pathways" },
    match: { zh: "较值得优先了解", en: "Worth exploring first" },
    explore: { zh: "可以了解", en: "Worth exploring" },
    check: { zh: "需要先补条件或谨慎评估", en: "Check requirements first" },
    matched: { zh: "已匹配的参考信号", en: "Matched signals" },
    verify: { zh: "还需要核对", en: "Still to verify" },
    noSignals: { zh: "没有匹配到额外信号；建议直接核对官方要求。", en: "No extra signals matched; check the official requirements directly." },
    official: { zh: "官方入口", en: "Official page" },
    region: { zh: "查看地区地图", en: "Region map" },
    guide: { zh: "查看签证指南", en: "Visa guide" },
    loading: { zh: "加载中…", en: "Loading…" },
    error: { zh: "规划自测数据加载失败，请稍后重试。", en: "Could not load the planning data. Please try again later." },
    empty: { zh: "这个地区暂无对应目标的路径信息。", en: "No pathways for this destination and goal yet." },
    signalCount: { zh: "项参考信号", en: "reference signals" },
    scoreNote: { zh: "匹配度仅供信息筛选，不代表资格或获签概率", en: "Screen only — not eligibility or a visa probability" },
    compare: { zh: "其他地区同目标参考", en: "Other destinations for the same goal" },
    compareNote: { zh: "按当前回答对同一目标的其他地区路径做横向信息筛选，仅供比较；点击可切换地区查看详情。", en: "Cross-destination screen for the same goal using your current answers — for comparison only. Click to switch destinations." },
  };
  const DEFAULTS = {
    region: "ca",
    goal: "study",
    age: "25_34",
    education: "bachelor",
    language: "intermediate",
    experience: "0_2",
    funds: "moderate",
  };
  const ORDER = ["region", "goal", "age", "education", "language", "experience", "funds"];

  const langButton = document.getElementById("lang");
  const disclaimerEl = document.getElementById("disclaimer");
  const fieldsEl = document.getElementById("fields");
  const resultsEl = document.getElementById("results");
  const state = { data: null, answers: { ...DEFAULTS } };

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const L = (key) => (LABEL[key] ? LABEL[key][lang] : key);
  const pick = (obj, base) => (obj ? (obj[`${base}_${lang}`] || obj[`${base}_zh`] || obj[`${base}_en`] || "") : "");

  function applyStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh]")) {
      el.textContent = lang === "zh" ? (el.dataset.zh || "") : (el.dataset.en || "");
    }
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    if (state.data) disclaimerEl.textContent = lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en;
  }

  function renderFields() {
    if (!state.data) return;
    fieldsEl.textContent = "";
    for (const key of ORDER) {
      const q = state.data.questions[key];
      if (!q) continue;
      const wrap = node("div", "field");
      const label = node("label", "", lang === "zh" ? q.label_zh : q.label_en);
      label.htmlFor = `plan-${key}`;
      const select = node("select");
      select.id = `plan-${key}`;
      select.name = key;
      for (const opt of q.options || []) {
        const option = node("option", "", lang === "zh" ? opt.label_zh : opt.label_en);
        option.value = opt.id;
        select.append(option);
      }
      if (!(state.answers[key] in Object.fromEntries((q.options || []).map((o) => [o.id, true])))) {
        state.answers[key] = (q.options && q.options[0] && q.options[0].id) || "";
      }
      select.value = state.answers[key];
      select.addEventListener("change", () => {
        state.answers[key] = select.value;
        renderResults();
      });
      wrap.append(label, select);
      fieldsEl.append(wrap);
    }
  }

  function matchLabel(score) {
    if (score >= 75) return { text: L("match"), cls: "high" };
    if (score >= 50) return { text: L("explore"), cls: "mid" };
    return { text: L("check"), cls: "low" };
  }

  function regionName(region) {
    return region[`name_${lang}`] || region.name_zh || region.name_en || "";
  }

  function compareSection(currentRegionId, goal) {
    const rows = [];
    for (const [rid, region] of Object.entries(state.data.regions)) {
      if (rid === currentRegionId) continue;
      const pathways = (region.pathways || []).filter((p) => p.goal === goal);
      if (!pathways.length) continue;
      let best = null;
      for (const pathway of pathways) {
        const evaluated = { pathway, ...evaluate(pathway) };
        if (!best || evaluated.score > best.score) best = evaluated;
      }
      rows.push({ rid, region, ...best });
    }
    if (!rows.length) return null;
    rows.sort((a, b) => b.score - a.score || regionName(a.region).localeCompare(regionName(b.region)));
    const section = node("section", "compare");
    section.append(
      node("h3", "", L("compare")),
      node("p", "form-note", L("compareNote")),
    );
    const ul = node("ul", "compare-list");
    for (const row of rows.slice(0, 3)) {
      const li = node("li", "compare-item");
      const badge = matchLabel(row.score);
      const link = node("a", "compare-link", `${regionName(row.region)} · ${pick(row.pathway, "title")}`);
      link.href = `?region=${encodeURIComponent(row.rid)}&goal=${encodeURIComponent(goal)}`;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        state.answers.region = row.rid;
        renderFields();
        renderResults();
      });
      li.append(link, node("span", `badge ${badge.cls}`, badge.text));
      ul.append(li);
    }
    section.append(ul);
    return section;
  }

  function evaluate(pathway) {
    const signals = Array.isArray(pathway.signals) ? pathway.signals : [];
    const matched = [];
    let score = 45;
    for (const signal of signals) {
      if ((signal.in || []).includes(state.answers[signal.field])) {
        score += signal.points || 0;
        matched.push(signal);
      }
    }
    score = Math.max(0, Math.min(100, score));
    return { score, matched, total: signals.length };
  }

  function renderGraduate(region, regionId, goal) {
    if (goal !== "study" && goal !== "work") return null;
    const routes = region && region.graduate_routes;
    if (!routes || !Array.isArray(routes.steps) || !routes.steps.length) return null;
    const section = node("section", "graduate");
    section.append(node("h3", "", lang === "zh" ? (routes.title_zh || routes.title_en || "") : (routes.title_en || routes.title_zh || "")));
    const note = lang === "zh" ? (routes.note_zh || routes.note_en || "") : (routes.note_en || routes.note_zh || "");
    if (note) section.append(node("p", "form-note", note));
    const ol = node("ol", "graduate-steps");
    for (const step of routes.steps) {
      const li = node("li", "graduate-step");
      const link = node("a", "official-link", L("official"));
      link.href = step.official_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      li.append(
        node("strong", "", lang === "zh" ? (step.title_zh || step.title_en || "") : (step.title_en || step.title_zh || "")),
        node("span", "", lang === "zh" ? (step.summary_zh || step.summary_en || "") : (step.summary_en || step.summary_zh || "")),
        link,
      );
      ol.append(li);
    }
    section.append(ol);
    const guide = node("a", "region-link", L("guide"));
    guide.href = `index.html?guide=${encodeURIComponent(regionId)}${lang === "en" ? "&lang=en" : ""}`;
    section.append(guide);
    return section;
  }

  function renderResults() {
    if (!state.data) return;
    resultsEl.textContent = "";
    const regionId = state.answers.region;
    const goal = state.answers.goal;
    const region = state.data.regions[regionId];
    const pathways = (region && region.pathways ? region.pathways : []).filter((p) => p.goal === goal);
    if (!region || !pathways.length) {
      resultsEl.append(node("p", "empty", L("empty")));
      return;
    }
    resultsEl.append(node("h2", "sr-only", L("results")));
    for (const pathway of pathways) {
      const { score, matched, total } = evaluate(pathway);
      const card = node("article", "result-card");
      const head = node("div", "result-head");
      const badge = matchLabel(score);
      head.append(
        node("h2", "", pick(pathway, "title")),
        node("span", `badge ${badge.cls}`, badge.text),
      );
      card.append(head);

      card.append(node("p", "summary", pick(pathway, "summary")));

      const meter = node("div", "meter");
      const bar = node("div", "meter-bar");
      const fill = node("i");
      fill.style.width = `${score}%`;
      bar.append(fill);
      meter.append(
        node("span", "", `${matched.length} / ${total} ${L("signalCount")}`),
        bar,
      );
      card.append(meter);

      card.append(node("h3", "", L("matched")));
      if (matched.length) {
        const ul = node("ul", "signal-list");
        for (const signal of matched) {
          ul.append(node("li", "", pick(signal, "note")));
        }
        card.append(ul);
      } else {
        card.append(node("p", "form-note", L("noSignals")));
      }

      card.append(node("h3", "", L("verify")));
      const verify = node("ul", "verify-list");
      for (const item of pathway[`verify_${lang}`] || pathway.verify_zh || []) {
        verify.append(node("li", "", item));
      }
      card.append(verify);

      const actions = node("div", "result-actions");
      const link = node("a", "official-link", L("official"));
      link.href = pathway.official_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      actions.append(link);
      const mapRegion = region.map_region === null ? null : (region.map_region || regionId);
      if (mapRegion) {
        const map = node("a", "region-link", L("region"));
        map.href = `../${mapRegion}/`;
        actions.append(map);
      } else {
        const guide = node("a", "region-link", L("guide"));
        guide.href = `index.html?guide=${regionId}`;
        actions.append(guide);
      }
      card.append(actions);
      card.append(node("p", "form-note", L("scoreNote")));
      resultsEl.append(card);
    }
    const graduate = renderGraduate(region, regionId, goal);
    if (graduate) resultsEl.append(graduate);
    const compare = compareSection(regionId, goal);
    if (compare) resultsEl.append(compare);
  }

  function setLang(next) {
    lang = next === "en" ? "en" : "zh";
    localStorage.setItem(KEY, lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
    applyStatic();
    if (state.data) {
      renderFields();
      renderResults();
    }
  }

  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));

  applyStatic();
  resultsEl.append(node("p", "empty", L("loading")));
  fetch("data/plan.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      state.data = data;
      const wantedRegion = qp.get("region");
      const wantedGoal = qp.get("goal");
      if (wantedRegion && data.regions && data.regions[wantedRegion]) state.answers.region = wantedRegion;
      if (wantedGoal && (data.questions.goal.options || []).some((o) => o.id === wantedGoal)) state.answers.goal = wantedGoal;
      applyStatic();
      renderFields();
      renderResults();
    })
    .catch(() => {
      resultsEl.textContent = "";
      resultsEl.append(node("p", "empty", L("error")));
    });
})();

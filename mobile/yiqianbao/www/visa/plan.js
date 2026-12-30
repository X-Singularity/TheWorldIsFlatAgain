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
    summaryTitle: { zh: "留学 / 移民规划自测 — 结果摘要", en: "Study / migration planning self-check — result summary" },
    copied: { zh: "结果摘要已复制到剪贴板。", en: "Result summary copied to clipboard." },
    copyFailed: { zh: "复制失败，请手动选择文本或使用导出功能。", en: "Copy failed; select the text manually or use an export option." },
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
  const printSummaryEl = document.getElementById("print-summary");
  const copyStatusEl = document.getElementById("plan-copy-status");
  const actionIds = ["plan-copy", "plan-export-txt", "plan-export-md", "plan-export-html", "plan-print"];
  const actionButtons = actionIds.map((id) => document.getElementById(id)).filter(Boolean);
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

  function compareRows(currentRegionId, goal) {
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
    rows.sort((a, b) => b.score - a.score || regionName(a.region).localeCompare(regionName(b.region)));
    return rows;
  }

  function compareSection(currentRegionId, goal) {
    const rows = compareRows(currentRegionId, goal);
    if (!rows.length) return null;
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
    guide.href = `index.html?guide=${encodeURIComponent(regionId)}&tag=${encodeURIComponent(goal)}${lang === "en" ? "&lang=en" : ""}`;
    section.append(guide);
    return section;
  }

  function questionLabel(key) {
    const q = state.data && state.data.questions ? state.data.questions[key] : null;
    if (!q) return key;
    return lang === "zh" ? (q.label_zh || q.label_en || key) : (q.label_en || q.label_zh || key);
  }

  function optionLabel(key, id) {
    const q = state.data && state.data.questions ? state.data.questions[key] : null;
    const opt = q && Array.isArray(q.options) ? q.options.find((o) => o.id === id) : null;
    if (!opt) return id;
    return lang === "zh" ? (opt.label_zh || opt.label_en || id) : (opt.label_en || opt.label_zh || id);
  }

  function resultModel() {
    if (!state.data) return null;
    const regionId = state.answers.region;
    const goal = state.answers.goal;
    const region = state.data.regions[regionId] || null;
    const conditions = ORDER.map((key) => ({
      label: questionLabel(key),
      value: optionLabel(key, state.answers[key]),
    }));
    const pathways = (region && Array.isArray(region.pathways) ? region.pathways : [])
      .filter((p) => p.goal === goal)
      .map((pathway) => {
        const evaluated = evaluate(pathway);
        return {
          title: pick(pathway, "title"),
          summary: pick(pathway, "summary"),
          badge: matchLabel(evaluated.score),
          matched: evaluated.matched.map((signal) => pick(signal, "note")),
          matchedCount: evaluated.matched.length,
          total: evaluated.total,
          verify: pathway[`verify_${lang}`] || pathway.verify_zh || [],
          official_url: pathway.official_url,
        };
      });
    let graduate = null;
    if ((goal === "study" || goal === "work") && region && region.graduate_routes) {
      const gr = region.graduate_routes;
      graduate = {
        title: lang === "zh" ? (gr.title_zh || gr.title_en || "") : (gr.title_en || gr.title_zh || ""),
        note: lang === "zh" ? (gr.note_zh || gr.note_en || "") : (gr.note_en || gr.note_zh || ""),
        steps: (gr.steps || []).map((step) => ({
          title: lang === "zh" ? (step.title_zh || step.title_en || "") : (step.title_en || step.title_zh || ""),
          summary: lang === "zh" ? (step.summary_zh || step.summary_en || "") : (step.summary_en || step.summary_zh || ""),
          official_url: step.official_url,
        })),
      };
    }
    const compare = compareRows(regionId, goal).slice(0, 3).map((row) => ({
      region: regionName(row.region),
      title: pick(row.pathway, "title"),
      badge: matchLabel(row.score),
    }));
    return {
      regionId,
      goal,
      regionLabel: region ? regionName(region) : optionLabel("region", regionId),
      conditions,
      pathways,
      graduate,
      compare,
      disclaimer: lang === "zh" ? state.data.disclaimer_zh : state.data.disclaimer_en,
    };
  }

  function buildResultSummaryText() {
    const m = resultModel();
    if (!m) return "";
    const lines = [L("summaryTitle"), "", L("your")];
    for (const c of m.conditions) lines.push(`- ${c.label}: ${c.value}`);
    if (m.pathways.length) {
      lines.push("", L("results"));
      for (const p of m.pathways) {
        lines.push(`- ${p.title} — ${p.badge.text} (${p.matchedCount}/${p.total} ${L("signalCount")})`);
        if (p.summary) lines.push(`  ${p.summary}`);
        if (p.matched.length) {
          lines.push(`  ${L("matched")}:`);
          for (const x of p.matched) lines.push(`  - ${x}`);
        }
        if (p.verify.length) {
          lines.push(`  ${L("verify")}:`);
          for (const x of p.verify) lines.push(`  - ${x}`);
        }
        if (p.official_url) lines.push(`  ${L("official")}: ${p.official_url}`);
      }
    } else {
      lines.push("", L("empty"));
    }
    if (m.graduate) {
      lines.push("", m.graduate.title);
      if (m.graduate.note) lines.push(m.graduate.note);
      for (const st of m.graduate.steps) {
        lines.push(`- ${st.title}: ${st.summary}`);
        if (st.official_url) lines.push(`  ${L("official")}: ${st.official_url}`);
      }
    }
    if (m.compare.length) {
      lines.push("", L("compare"));
      for (const r of m.compare) lines.push(`- ${r.region} · ${r.title} — ${r.badge.text}`);
    }
    lines.push("", L("scoreNote"), "", m.disclaimer);
    return lines.join("\n");
  }

  function buildResultSummaryMarkdown() {
    const m = resultModel();
    if (!m) return "";
    const lines = [`# ${L("summaryTitle")}`, "", `## ${L("your")}`, ""];
    for (const c of m.conditions) lines.push(`- **${c.label}**: ${c.value}`);
    if (m.pathways.length) {
      lines.push("", `## ${L("results")}`);
      for (const p of m.pathways) {
        lines.push("", `### ${p.title} — ${p.badge.text}`, "", `*${p.matchedCount}/${p.total} ${L("signalCount")}*`, "", p.summary);
        if (p.matched.length) {
          lines.push("", `**${L("matched")}**`, "");
          for (const x of p.matched) lines.push(`- ${x}`);
        }
        if (p.verify.length) {
          lines.push("", `**${L("verify")}**`, "");
          for (const x of p.verify) lines.push(`- ${x}`);
        }
        if (p.official_url) lines.push("", `[${L("official")}](${p.official_url})`);
      }
    } else {
      lines.push("", `> ${L("empty")}`);
    }
    if (m.graduate) {
      lines.push("", `## ${m.graduate.title}`, "", m.graduate.note, "");
      for (const st of m.graduate.steps) {
        lines.push(`- **${st.title}** — ${st.summary}${st.official_url ? ` ([${L("official")}](${st.official_url}))` : ""}`);
      }
    }
    if (m.compare.length) {
      lines.push("", `## ${L("compare")}`, "");
      for (const r of m.compare) lines.push(`- ${r.region} · ${r.title} — ${r.badge.text}`);
    }
    lines.push("", "---", "", `> ${L("scoreNote")}`, ">", ...m.disclaimer.split(/\n+/).map((line) => `> ${line}`));
    return lines.join("\n") + "\n";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  function buildResultSummaryHtml() {
    const m = resultModel();
    if (!m) return "";
    const conditions = m.conditions.map((c) => `<li><strong>${escapeHtml(c.label)}</strong>: ${escapeHtml(c.value)}</li>`).join("");
    const pathways = m.pathways.map((p) => {
      const matched = p.matched.length ? `<h4>${escapeHtml(L("matched"))}</h4><ul>${p.matched.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : "";
      const verify = p.verify.length ? `<h4>${escapeHtml(L("verify"))}</h4><ul>${p.verify.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : "";
      const official = p.official_url ? `<p><a href="${escapeHtml(p.official_url)}">${escapeHtml(L("official"))}</a></p>` : "";
      return `<section><h2>${escapeHtml(p.title)} <small>${escapeHtml(p.badge.text)}</small></h2><p class="meta">${p.matchedCount}/${p.total} ${escapeHtml(L("signalCount"))}</p><p>${escapeHtml(p.summary)}</p>${matched}${verify}${official}</section>`;
    }).join("\n");
    const graduate = m.graduate ? `<section><h2>${escapeHtml(m.graduate.title)}</h2><p>${escapeHtml(m.graduate.note)}</p><ol>${m.graduate.steps.map((st) => `<li><strong>${escapeHtml(st.title)}</strong> — ${escapeHtml(st.summary)}${st.official_url ? ` <a href="${escapeHtml(st.official_url)}">${escapeHtml(L("official"))}</a>` : ""}</li>`).join("")}</ol></section>` : "";
    const compare = m.compare.length ? `<section><h2>${escapeHtml(L("compare"))}</h2><ul>${m.compare.map((r) => `<li>${escapeHtml(r.region)} · ${escapeHtml(r.title)} — ${escapeHtml(r.badge.text)}</li>`).join("")}</ul></section>` : "";
    return `<!doctype html>
<html lang="${lang === "zh" ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(L("summaryTitle"))} — ${escapeHtml(m.regionLabel)}</title>
<style>
body { font: 15px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; max-width: 820px; margin: 32px auto; padding: 0 18px; color: #111; }
h1 { margin: 0 0 4px; font-size: 25px; }
h2 { margin: 22px 0 6px; font-size: 18px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
h3 { margin: 16px 0 4px; font-size: 15px; }
h4 { margin: 12px 0 4px; font-size: 13px; color: #444; }
p { margin: 5px 0; }
ul, ol { margin: 6px 0; padding-left: 22px; }
li { margin: 4px 0; }
.meta { color: #666; font-size: 12px; }
small { font-weight: normal; font-size: 12px; color: #555; }
blockquote { border-left: 3px solid #c9a45c; margin: 18px 0 0; padding: 8px 12px; color: #555; background: #faf7ef; }
</style>
</head>
<body>
<h1>${escapeHtml(L("summaryTitle"))}</h1>
<p class="meta">${escapeHtml(m.regionLabel)}</p>
<section><h2>${escapeHtml(L("your"))}</h2><ul>${conditions}</ul></section>
${m.pathways.length ? `<section><h2>${escapeHtml(L("results"))}</h2>${pathways}</section>` : `<p>${escapeHtml(L("empty"))}</p>`}
${graduate}
${compare}
<blockquote>${escapeHtml(L("scoreNote"))}<br>${escapeHtml(m.disclaimer)}</blockquote>
</body>
</html>
`;
  }

  function downloadPlanFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    if (window.TWIFAShare) { window.TWIFAShare.saveBlob(filename, blob); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  function exportPlanSummary(format) {
    if (!state.data) return;
    const base = `migration-plan-${state.answers.region}-${state.answers.goal}-${lang}`;
    if (format === "md") downloadPlanFile(`${base}.md`, buildResultSummaryMarkdown(), "text/markdown;charset=utf-8");
    else if (format === "html") downloadPlanFile(`${base}.html`, buildResultSummaryHtml(), "text/html;charset=utf-8");
    else downloadPlanFile(`${base}.txt`, buildResultSummaryText() + "\n", "text/plain;charset=utf-8");
  }

  function updatePrintSummary() {
    if (!printSummaryEl || !state.data) return;
    printSummaryEl.textContent = buildResultSummaryText();
  }

  let statusTimer = 0;
  function setCopyStatus(text) {
    if (!copyStatusEl) return;
    copyStatusEl.textContent = text;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      if (copyStatusEl) copyStatusEl.textContent = "";
    }, 4000);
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

  function copyResultSummary() {
    if (!state.data) return;
    const text = buildResultSummaryText();
    const done = () => setCopyStatus(L("copied"));
    const fail = () => setCopyStatus(L("copyFailed"));
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        if (fallbackCopy(text)) done();
        else fail();
      });
    } else if (fallbackCopy(text)) done();
    else fail();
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
      updatePrintSummary();
      return;
    }
    resultsEl.append(node("h2", "sr-only", L("results")));
    const goalLabel = optionLabel("goal", goal);
    const goalGuideRow = node("p", "goal-guide-link");
    const goalGuideLink = node(
      "a",
      "region-link",
      lang === "zh" ? `查看「${goalLabel}」相关签证指南 →` : `Browse visa guides for ${goalLabel} →`,
    );
    goalGuideLink.href = `index.html?tag=${encodeURIComponent(goal)}${lang === "en" ? "&lang=en" : ""}`;
    goalGuideRow.append(goalGuideLink);
    resultsEl.append(goalGuideRow);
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
        guide.href = `index.html?guide=${encodeURIComponent(regionId)}&tag=${encodeURIComponent(goal)}${lang === "en" ? "&lang=en" : ""}`;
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
    updatePrintSummary();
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
  const copyBtn = document.getElementById("plan-copy");
  const exportTxtBtn = document.getElementById("plan-export-txt");
  const exportMdBtn = document.getElementById("plan-export-md");
  const exportHtmlBtn = document.getElementById("plan-export-html");
  const printBtn = document.getElementById("plan-print");
  if (copyBtn) copyBtn.addEventListener("click", copyResultSummary);
  if (exportTxtBtn) exportTxtBtn.addEventListener("click", () => exportPlanSummary("txt"));
  if (exportMdBtn) exportMdBtn.addEventListener("click", () => exportPlanSummary("md"));
  if (exportHtmlBtn) exportHtmlBtn.addEventListener("click", () => exportPlanSummary("html"));
  if (printBtn) printBtn.addEventListener("click", () => window.print());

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
      for (const btn of actionButtons) btn.disabled = false;
    })
    .catch(() => {
      resultsEl.textContent = "";
      resultsEl.append(node("p", "empty", L("error")));
    });
})();

// Local-only document scanner: images are processed with Canvas in this browser
// and exported as a multi-page PDF or JPEGs; nothing is uploaded or stored.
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
    disclaimer: {
      zh: "本页为本地图片整理与 PDF 生成工具，不是官方扫描/认证服务，也不保证任何签证或申请结果；输出规格请以目的地使领馆和官方签证网站要求为准。",
      en: "General information and a local image-organising/PDF tool only; not an official scanning/certification service or a visa guarantee. Follow the destination mission and official visa website for output specifications.",
    },
    empty: { zh: "还没有图片。点击左侧「选择图片」或「拍照」开始。", en: "No images yet. Use “Choose images” or “Take photo” to start." },
    count: { zh: "共 {n} 张图片", en: "{n} image(s)" },
    labelPlaceholder: { zh: "材料标签（如：护照首页 / 银行流水）", en: "Document label (e.g. passport bio page / bank statement)" },
    rotate: { zh: "旋转 90°", en: "Rotate 90°" },
    trim: { zh: "裁边", en: "Trim" },
    remove: { zh: "删除", en: "Remove" },
    moveUp: { zh: "上移", en: "Move up" },
    moveDown: { zh: "下移", en: "Move down" },
    noItems: { zh: "请先添加图片。", en: "Add images first." },
    noImages: { zh: "没有可读取的图片文件。", en: "No readable image files selected." },
    loading: { zh: "正在读取图片…", en: "Loading images…" },
    added: { zh: "已添加 {n} 张图片。", en: "{n} image(s) added." },
    skipped: { zh: "已添加 {n} 张，{m} 个文件无法读取。", en: "{n} added; {m} file(s) could not be read." },
    buildingPdf: { zh: "正在本机生成 PDF…", en: "Building PDF locally…" },
    pdfDone: { zh: "PDF 已生成并开始下载。", en: "PDF generated and download started." },
    buildingImages: { zh: "正在导出图片…", en: "Exporting images…" },
    imagesDone: { zh: "已导出 {n} 张图片。", en: "Exported {n} image(s)." },
    exportFailed: { zh: "导出失败，请检查图片后重试。", en: "Export failed; check the images and try again." },
    cleared: { zh: "已清空本次图片列表与预览。", en: "Cleared this image list and previews." },
    clearConfirm: { zh: "确定清空当前所有图片吗？此操作不可撤销。", en: "Clear all current images? This cannot be undone." },
    rotated: { zh: "已旋转当前图片。", en: "Image rotated." },
    trimmed: { zh: "裁边已调整为 {n}%。", en: "Trim set to {n}%." },
    moved: { zh: "已调整顺序。", en: "Order updated." },
    removed: { zh: "已删除该图片。", en: "Image removed." },
  };

  const PRESETS = {
    high: { maxDim: 2200, quality: 0.92 },
    standard: { maxDim: 1600, quality: 0.84 },
    compact: { maxDim: 1200, quality: 0.72 },
  };
  const TRIMS = [0, 0.05, 0.10, 0.15];
  const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792] };

  const langButton = document.getElementById("lang");
  const filesInput = document.getElementById("scan-files");
  const cameraInput = document.getElementById("scan-camera");
  const prefixInput = document.getElementById("scan-prefix");
  const qualitySelect = document.getElementById("scan-quality");
  const pageSelect = document.getElementById("scan-page");
  const itemsEl = document.getElementById("scan-items");
  const countEl = document.getElementById("scan-count");
  const statusEl = document.getElementById("scan-status");
  const pdfBtn = document.getElementById("scan-pdf");
  const imagesBtn = document.getElementById("scan-images");
  const clearBtn = document.getElementById("scan-clear");
  const disclaimerEl = document.getElementById("disclaimer");

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const L = (key) => (LABEL[key] ? LABEL[key][lang] : key);
  const state = { items: [], seq: 0, busy: false, statusTimer: 0 };

  function applyStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh]")) {
      el.textContent = lang === "zh" ? (el.dataset.zh || "") : (el.dataset.en || "");
    }
    if (disclaimerEl) disclaimerEl.textContent = L("disclaimer");
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
  }

  function setStatus(text, autoClear) {
    if (!statusEl) return;
    statusEl.textContent = text || "";
    clearTimeout(state.statusTimer);
    if (autoClear && text) {
      state.statusTimer = setTimeout(() => {
        if (statusEl) statusEl.textContent = "";
      }, 4500);
    }
  }

  function setBusy(busy) {
    state.busy = busy;
    for (const btn of [pdfBtn, imagesBtn, clearBtn]) {
      if (btn) btn.disabled = busy || (btn !== clearBtn && state.items.length === 0);
    }
  }

  function updateControls() {
    if (pdfBtn) pdfBtn.disabled = state.busy || state.items.length === 0;
    if (imagesBtn) imagesBtn.disabled = state.busy || state.items.length === 0;
    if (clearBtn) clearBtn.disabled = state.busy || state.items.length === 0;
    if (countEl) countEl.textContent = L("count").replace("{n}", state.items.length);
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("image load failed"));
      };
      img.src = url;
    });
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []).filter((file) => (
      (file.type && file.type.startsWith("image/"))
      || /\.(png|jpe?g|webp|bmp|gif)$/i.test(file.name || "")
    ));
    if (!files.length) {
      setStatus(L("noImages"), true);
      return;
    }
    setStatus(L("loading"));
    let added = 0;
    let skipped = 0;
    for (const file of files) {
      try {
        const loaded = await loadImage(file);
        state.items.push({
          id: (state.seq += 1),
          name: file.name || `image-${state.seq}`,
          size: file.size || 0,
          img: loaded.img,
          url: loaded.url,
          rotation: 0,
          trim: 0,
          label: "",
        });
        added += 1;
      } catch {
        skipped += 1;
      }
    }
    renderList();
    if (skipped) setStatus(L("skipped").replace("{n}", added).replace("{m}", skipped), true);
    else setStatus(L("added").replace("{n}", added), true);
  }

  function renderItemCanvas(item, maxDim) {
    const img = item.img;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const t = item.trim || 0;
    const sx = iw * t;
    const sy = ih * t;
    const sw = iw * (1 - 2 * t);
    const sh = ih * (1 - 2 * t);
    const rotation = ((item.rotation % 360) + 360) % 360;
    const ow = rotation % 180 === 0 ? sw : sh;
    const oh = rotation % 180 === 0 ? sh : sw;
    const scale = Math.min(1, maxDim / Math.max(ow, oh));
    const cw = Math.max(1, Math.round(ow * scale));
    const ch = Math.max(1, Math.round(oh * scale));
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas unavailable");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cw, ch);
    ctx.save();
    if (rotation === 90) {
      ctx.translate(cw, 0);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, ch, cw);
    } else if (rotation === 180) {
      ctx.translate(cw, ch);
      ctx.rotate(Math.PI);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    } else if (rotation === 270) {
      ctx.translate(0, ch);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, ch, cw);
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    }
    ctx.restore();
    return canvas;
  }

  function moveItem(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.items.length) return;
    const list = state.items;
    const tmp = list[index];
    list[index] = list[target];
    list[target] = tmp;
    renderList();
    setStatus(L("moved"), true);
  }

  function rotateItem(index) {
    const item = state.items[index];
    if (!item) return;
    item.rotation = (item.rotation + 90) % 360;
    renderList();
    setStatus(L("rotated"), true);
  }

  function cycleTrim(index) {
    const item = state.items[index];
    if (!item) return;
    const current = TRIMS.indexOf(item.trim);
    item.trim = TRIMS[(current + 1) % TRIMS.length];
    renderList();
    setStatus(L("trimmed").replace("{n}", Math.round(item.trim * 100)), true);
  }

  function removeItem(index) {
    const item = state.items[index];
    if (!item) return;
    URL.revokeObjectURL(item.url);
    state.items.splice(index, 1);
    renderList();
    setStatus(L("removed"), true);
  }

  function clearAll() {
    if (!state.items.length) return;
    if (!window.confirm(L("clearConfirm"))) return;
    for (const item of state.items) URL.revokeObjectURL(item.url);
    state.items = [];
    renderList();
    setStatus(L("cleared"), true);
  }

  function renderList() {
    if (!itemsEl) return;
    itemsEl.textContent = "";
    updateControls();
    if (!state.items.length) {
      itemsEl.append(node("p", "scan-empty", L("empty")));
      return;
    }
    state.items.forEach((item, index) => {
      const row = node("article", "scan-item");
      const preview = renderItemCanvas(item, 110);
      preview.className = "scan-preview";
      preview.setAttribute("aria-hidden", "true");
      const meta = node("div", "scan-meta");
      meta.append(node("strong", "", item.label || item.name));
      const parts = [`${item.img.naturalWidth || item.img.width} × ${item.img.naturalHeight || item.img.height}`];
      if (item.rotation) parts.push(`${lang === "zh" ? "旋转" : "Rotated"} ${item.rotation}°`);
      if (item.trim) parts.push(`${L("trim")} ${Math.round(item.trim * 100)}%`);
      meta.append(node("span", "scan-dims", parts.join(" · ")));
      const labelInput = document.createElement("input");
      labelInput.type = "text";
      labelInput.className = "scan-label";
      labelInput.value = item.label;
      labelInput.placeholder = L("labelPlaceholder");
      labelInput.setAttribute("aria-label", L("labelPlaceholder"));
      labelInput.addEventListener("input", () => {
        item.label = labelInput.value;
        const title = row.querySelector("strong");
        if (title) title.textContent = item.label || item.name;
      });
      meta.append(labelInput);

      const actions = node("div", "scan-item-actions");
      const up = node("button", "scan-mini", "↑");
      up.type = "button";
      up.title = L("moveUp");
      up.setAttribute("aria-label", L("moveUp"));
      up.disabled = index === 0;
      up.addEventListener("click", () => moveItem(index, -1));
      const down = node("button", "scan-mini", "↓");
      down.type = "button";
      down.title = L("moveDown");
      down.setAttribute("aria-label", L("moveDown"));
      down.disabled = index === state.items.length - 1;
      down.addEventListener("click", () => moveItem(index, 1));
      const rotate = node("button", "scan-mini", L("rotate"));
      rotate.type = "button";
      rotate.addEventListener("click", () => rotateItem(index));
      const trim = node("button", "scan-mini", `${L("trim")} ${Math.round(item.trim * 100)}%`);
      trim.type = "button";
      trim.addEventListener("click", () => cycleTrim(index));
      const remove = node("button", "scan-mini danger", L("remove"));
      remove.type = "button";
      remove.addEventListener("click", () => removeItem(index));
      actions.append(up, down, rotate, trim, remove);
      row.append(preview, meta, actions);
      itemsEl.append(row);
    });
  }

  function safeFilename(value) {
    const cleaned = String(value || "").trim()
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, "-")
      .replace(/^-+|-+$/g, "");
    return cleaned || "scanned-documents";
  }

  function base64ToBytes(base64) {
    const binary = atob(base64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
    return out;
  }

  function fmtNum(value) {
    return String(Math.round(value * 100) / 100);
  }

  function buildPdf(entries, pageBase) {
    if (!entries.length) throw new Error("no pages");
    const encoder = new TextEncoder();
    const chunks = [];
    let length = 0;
    const offsets = [];
    const push = (part) => {
      const bytes = typeof part === "string" ? encoder.encode(part) : part;
      chunks.push(bytes);
      length += bytes.length;
    };
    const startObj = (num) => {
      offsets[num] = length;
      push(`${num} 0 obj\n`);
    };
    const endObj = () => push("\nendobj\n");
    const n = entries.length;
    const maxObj = 2 + n * 3;
    const margin = 18;
    const layout = entries.map((entry, index) => {
      const landscape = entry.width > entry.height;
      const pw = landscape ? pageBase[1] : pageBase[0];
      const ph = landscape ? pageBase[0] : pageBase[1];
      const scale = Math.min((pw - margin * 2) / entry.width, (ph - margin * 2) / entry.height);
      const dw = entry.width * scale;
      const dh = entry.height * scale;
      const x = (pw - dw) / 2;
      const y = (ph - dh) / 2;
      return { ...entry, page: index + 1, pw, ph, dw, dh, x, y };
    });

    push("%PDF-1.4\n");
    startObj(1);
    push("<< /Type /Catalog /Pages 2 0 R >>");
    endObj();
    const kids = layout.map((item) => `${3 + (item.page - 1) * 3} 0 R`).join(" ");
    startObj(2);
    push(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`);
    endObj();
    for (const item of layout) {
      const pageObj = 3 + (item.page - 1) * 3;
      const contentObj = pageObj + 1;
      const imageObj = pageObj + 2;
      startObj(pageObj);
      push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmtNum(item.pw)} ${fmtNum(item.ph)}] /Resources << /XObject << /Im${item.page} ${imageObj} 0 R >> >> /Contents ${contentObj} 0 R >>`);
      endObj();
      const content = `q\n${fmtNum(item.dw)} 0 0 ${fmtNum(item.dh)} ${fmtNum(item.x)} ${fmtNum(item.y)} cm\n/Im${item.page} Do\nQ\n`;
      startObj(contentObj);
      push(`<< /Length ${content.length} >>\nstream\n${content}endstream`);
      endObj();
      startObj(imageObj);
      push(`<< /Type /XObject /Subtype /Image /Width ${item.width} /Height ${item.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${item.bytes.length} >>\nstream\n`);
      push(item.bytes);
      push("\nendstream");
      endObj();
    }
    const xrefOffset = length;
    offsets[0] = 0;
    let xref = `xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`;
    for (let num = 1; num <= maxObj; num += 1) {
      xref += `${String(offsets[num] || 0).padStart(10, "0")} 00000 n \n`;
    }
    push(xref);
    push(`trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);
    const out = new Uint8Array(length);
    let cursor = 0;
    for (const chunk of chunks) {
      out.set(chunk, cursor);
      cursor += chunk.length;
    }
    return out;
  }

  function downloadBlob(filename, blob) {
    if (window.TWIFAShare) { window.TWIFAShare.saveBlob(filename, blob); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function exportEntries() {
    const preset = PRESETS[qualitySelect && qualitySelect.value] || PRESETS.standard;
    return state.items.map((item) => {
      const canvas = renderItemCanvas(item, preset.maxDim);
      return { canvas, width: canvas.width, height: canvas.height, quality: preset.quality };
    });
  }

  async function exportPdf() {
    if (!state.items.length) {
      setStatus(L("noItems"), true);
      return;
    }
    setBusy(true);
    setStatus(L("buildingPdf"));
    try {
      const pageBase = PAGE_SIZES[pageSelect && pageSelect.value] || PAGE_SIZES.a4;
      const entries = exportEntries().map((entry) => {
        const dataUrl = entry.canvas.toDataURL("image/jpeg", entry.quality);
        const base64 = (dataUrl.split(",")[1] || "");
        return { bytes: base64ToBytes(base64), width: entry.width, height: entry.height };
      });
      const pdf = buildPdf(entries, pageBase);
      const prefix = safeFilename(prefixInput ? prefixInput.value : "scanned-documents");
      downloadBlob(`${prefix}.pdf`, new Blob([pdf], { type: "application/pdf" }));
      setStatus(L("pdfDone"), true);
    } catch {
      setStatus(L("exportFailed"), true);
    }
    setBusy(false);
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function exportImages() {
    if (!state.items.length) {
      setStatus(L("noItems"), true);
      return;
    }
    setBusy(true);
    setStatus(L("buildingImages"));
    try {
      const prefix = safeFilename(prefixInput ? prefixInput.value : "scanned-documents");
      const entries = exportEntries();
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        const blob = await new Promise((resolve) => entry.canvas.toBlob(resolve, "image/jpeg", entry.quality));
        if (!blob) throw new Error("blob failed");
        downloadBlob(`${prefix}-${String(i + 1).padStart(2, "0")}.jpg`, blob);
        if (i < entries.length - 1) await delay(180);
      }
      setStatus(L("imagesDone").replace("{n}", entries.length), true);
    } catch {
      setStatus(L("exportFailed"), true);
    }
    setBusy(false);
  }

  function setLang(next) {
    lang = next === "en" ? "en" : "zh";
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      // Ignore storage errors.
    }
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
    applyStatic();
    renderList();
  }

  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  if (filesInput) {
    filesInput.addEventListener("change", () => {
      addFiles(filesInput.files);
      filesInput.value = "";
    });
  }
  if (cameraInput) {
    cameraInput.addEventListener("change", () => {
      addFiles(cameraInput.files);
      cameraInput.value = "";
    });
  }
  if (pdfBtn) pdfBtn.addEventListener("click", exportPdf);
  if (imagesBtn) imagesBtn.addEventListener("click", exportImages);
  if (clearBtn) clearBtn.addEventListener("click", clearAll);
  window.addEventListener("pagehide", () => {
    for (const item of state.items) URL.revokeObjectURL(item.url);
  });

  applyStatic();
  renderList();
})();

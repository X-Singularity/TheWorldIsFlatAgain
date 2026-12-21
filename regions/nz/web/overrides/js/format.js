// Number/currency formatting for the regional pages. Units follow the UI language:
// K/M/B/T in English, 万/亿/万亿 in Chinese. The language toggle reloads the page,
// so reading it once at module load is enough.
const KEY = "usaciv.lang";
const qp = new URLSearchParams(location.search).get("lang");
const stored = localStorage.getItem(KEY);
const EN = (qp === "en" || qp === "zh" ? qp : stored === "en" ? "en" : "zh") === "en";

export function compact(n) {
  if (n == null || Number.isNaN(n)) return "–";
  const a = Math.abs(n);
  if (EN) {
    if (a >= 1e12) return (n / 1e12).toFixed(a >= 1e13 ? 1 : 2) + "T";
    if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e11 ? 0 : 1) + "B";
    if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e8 ? 0 : 1) + "M";
    if (a >= 1e3) return (n / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.0$/, "") + "K";
    return String(Math.round(n));
  }
  if (a >= 1e12) return (n / 1e12).toFixed(1) + "万亿";
  if (a >= 1e8) return (n / 1e8).toFixed(a >= 1e10 ? 0 : 1) + "亿";
  if (a >= 1e4) return (n / 1e4).toFixed(a >= 1e6 ? 0 : 1).replace(/\.0$/, "") + "万";
  if (a >= 1e3) return (n / 1e3).toFixed(0) + "千";
  return String(Math.round(n));
}

export function cny(n) {
  if (n == null || Number.isNaN(n)) return "–";
  if (EN) return compact(n);
  const a = Math.abs(n);
  if (a >= 1e12) return (n / 1e12).toFixed(a >= 1e13 ? 1 : 2) + "万亿";
  if (a >= 1e8) return (n / 1e8).toFixed(a >= 1e10 ? 0 : 1) + "亿";
  if (a >= 1e4) return (n / 1e4).toFixed(a >= 1e6 ? 0 : 1) + "万";
  return String(Math.round(n));
}
export const money = (n) => (n == null ? "–" : "$" + compact(n));
export const dollars = (n) => (n == null ? "–" : "$" + Math.round(n).toLocaleString("en-US"));
export const int = (n) => (n == null ? "–" : Math.round(n).toLocaleString("en-US"));
export const pct = (x, d = 1) => (x == null ? "–" : (x * 100).toFixed(d) + "%");

export function yieldValue(y, v) {
  return y.unit === "usd" ? money(v) : compact(v);
}

export function popShort(n) {
  if (EN) {
    if (n >= 1e7) return Math.round(n / 1e6) + "M";
    if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
    return Math.round(n / 1e3) + "K";
  }
  if (n >= 1e8) return (n / 1e8).toFixed(1) + "亿";
  if (n >= 1e4) return (n / 1e4).toFixed(0) + "万";
  return Math.round(n / 1e3) + "千";
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

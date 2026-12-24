// Local-only .ics calendar export shared by /visa/ and /yqbao/.
// Exposes window.TWIFATimelineIcs with build() and filename().
(() => {
  "use strict";

  const PRODID = "-//TheWorldIsFlatAgain//Visa Timeline//EN";
  const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function parseIsoDate(value) {
    const match = String(value || "").match(DATE_RE);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() !== year
      || date.getUTCMonth() !== month - 1
      || date.getUTCDate() !== day
    ) {
      return null;
    }
    return date;
  }

  function compactDate(date) {
    return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;
  }

  function nextDay(date) {
    return new Date(date.getTime() + 86400000);
  }

  function stamp(value) {
    let date = value instanceof Date ? value : new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) date = new Date();
    return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T`
      + `${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
  }

  function escapeText(value) {
    return String(value == null ? "" : value)
      .replace(/\\/g, "\\\\")
      .replace(/\r\n|\r|\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  }

  function charBytes(ch) {
    const cp = ch.codePointAt(0);
    if (cp <= 0x7f) return 1;
    if (cp <= 0x7ff) return 2;
    if (cp <= 0xffff) return 3;
    return 4;
  }

  function foldLine(line) {
    const chunks = [];
    let current = "";
    let bytes = 0;
    for (const ch of String(line)) {
      const size = charBytes(ch);
      if (bytes + size > 75) {
        chunks.push(current);
        current = " " + ch;
        bytes = 1 + size;
      } else {
        current += ch;
        bytes += size;
      }
    }
    chunks.push(current);
    return chunks.join("\r\n");
  }

  function build(options) {
    const opts = options || {};
    const events = Array.isArray(opts.events) ? opts.events : [];
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      `PRODID:${PRODID}`,
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${escapeText(opts.name || "Visa timeline")}`,
    ];
    const generated = stamp(opts.generatedAt);
    let count = 0;
    for (const event of events) {
      const start = parseIsoDate(event && event.date);
      if (!start) continue;
      const end = nextDay(start);
      const summary = event.summary || event.title || "";
      if (!summary) continue;
      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${escapeText(event.uid || `event-${compactDate(start)}-${count}`)}`);
      lines.push(`DTSTAMP:${generated}`);
      lines.push(`DTSTART;VALUE=DATE:${compactDate(start)}`);
      lines.push(`DTEND;VALUE=DATE:${compactDate(end)}`);
      lines.push(`SUMMARY:${escapeText(summary)}`);
      if (event.description) lines.push(`DESCRIPTION:${escapeText(event.description)}`);
      if (event.url) lines.push(`URL:${escapeText(event.url)}`);
      lines.push("END:VEVENT");
      count += 1;
    }
    if (!count) return "";
    lines.push("END:VCALENDAR");
    return lines.map(foldLine).join("\r\n") + "\r\n";
  }

  function filename(guideId, date, lang) {
    const id = String(guideId || "guide").replace(/[^a-z0-9_-]+/gi, "-");
    const day = DATE_RE.test(String(date || "")) ? String(date) : "plan";
    const code = lang === "en" ? "en" : "zh";
    return `visa-timeline-${id}-${day}-${code}.ics`;
  }

  window.TWIFATimelineIcs = {
    build,
    filename,
    escapeText,
    foldLine,
  };
})();

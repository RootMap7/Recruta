// A small iCalendar (RFC 5545) writer for the calendar subscription feed.

export type IcsEvent = {
  uid: string;
  title: string;
  description?: string | null;
  url?: string | null;
  /** A timed event, or an all-day one on a Nairobi day ("2026-12-04"). */
  when: { start: Date; end: Date } | { day: string };
  updatedAt?: Date;
};

/** Escape text values: backslash, semicolon, comma and newlines. */
export function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Fold lines longer than 75 octets, continuing with a leading space, without splitting a UTF-8 character. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const ch of line) {
    const bytes = encoder.encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (size + bytes > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += ch;
    size += bytes;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

/** 2026-11-12T11:00:00.000Z → 20261112T110000Z */
export function icsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

const icsDate = (day: string) => day.replace(/-/g, "");

function nextDay(day: string) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function buildCalendar(name: string, events: IcsEvent[], now = new Date()): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Recruta//Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(name)}`,
    "X-WR-TIMEZONE:Africa/Nairobi",
    // Ask calendar apps to check for changes hourly (Google sets its own pace).
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  for (const e of events) {
    lines.push("BEGIN:VEVENT", `UID:${e.uid}`, `DTSTAMP:${icsUtc(e.updatedAt ?? now)}`);
    if ("day" in e.when) {
      lines.push(`DTSTART;VALUE=DATE:${icsDate(e.when.day)}`, `DTEND;VALUE=DATE:${icsDate(nextDay(e.when.day))}`, "TRANSP:TRANSPARENT");
    } else {
      lines.push(`DTSTART:${icsUtc(e.when.start)}`, `DTEND:${icsUtc(e.when.end)}`);
    }
    lines.push(`SUMMARY:${escapeText(e.title)}`);
    if (e.description) lines.push(`DESCRIPTION:${escapeText(e.description)}`);
    if (e.url) lines.push(`URL:${e.url}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

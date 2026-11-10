export const TIME_ZONE = "Africa/Nairobi";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

/** A Postgres `date` ("2026-12-04") has no time zone; pin it to midday UTC so it never shifts a day. */
function toDate(value: Date | string): Date {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T12:00:00Z`);
  return new Date(value);
}

/** "10 Nov 2026" in Nairobi time. Unknown dates show as an em dash. */
export function formatDate(value: Date | string | null | undefined): string {
  if (value == null) return "—";
  const d = toDate(value);
  return Number.isNaN(d.getTime()) ? "—" : dateFormat.format(d);
}

/** "14:20", 24-hour, Nairobi time. */
export function formatTime(value: Date | string | null | undefined): string {
  if (value == null) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : timeFormat.format(d);
}

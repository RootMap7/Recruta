// Calendar arithmetic in Africa/Nairobi. Nairobi is UTC+3 all year (no daylight saving), so a
// day key like "2026-11-10" maps to a fixed span of UTC time.
import { TIME_ZONE } from "./dates.ts";

const OFFSET = "+03:00";
const keyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

/** "2026-11-10": the Nairobi calendar day of an instant. */
export function dayKey(date: Date): string {
  return keyFormat.format(date);
}

/** The first instant of a Nairobi day. */
export function startOfDay(key: string): Date {
  return new Date(`${key}T00:00:00${OFFSET}`);
}

/** A Nairobi date and 24-hour time ("14:20") as an instant. */
export function atTime(key: string, time: string): Date {
  return new Date(`${key}T${time}:00${OFFSET}`);
}

export function addDays(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isDayKey(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(`${v}T12:00:00Z`).getTime());
}

export function isMonthKey(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
}

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

/** Weeks of day keys for a month view, Monday first, padded with the neighbouring months' days. */
export function monthGrid(month: string): string[][] {
  const first = `${month}-01`;
  const weekday = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  let day = addDays(first, -weekday);
  const weeks: string[][] = [];
  do {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(day);
      day = addDays(day, 1);
    }
    weeks.push(week);
  } while (day.slice(0, 7) === month);
  return weeks;
}

/** Monday to Sunday containing the day. */
export function weekRange(key: string): { start: string; end: string } {
  const weekday = (new Date(`${key}T12:00:00Z`).getUTCDay() + 6) % 7;
  const start = addDays(key, -weekday);
  return { start, end: addDays(start, 7) };
}

const longDay = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const monthTitle = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const shortDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** "Tuesday 10 November" */
export const formatLongDay = (key: string) => longDay.format(new Date(`${key}T12:00:00Z`)).replace(",", "");
/** "November 2026" */
export const formatMonth = (month: string) => monthTitle.format(new Date(`${month}-01T12:00:00Z`));
/** "Thu 12 Nov" */
export const formatShortDay = (key: string) => shortDay.format(new Date(`${key}T12:00:00Z`)).replace(",", "");

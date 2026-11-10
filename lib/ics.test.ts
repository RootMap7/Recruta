import { describe, expect, it } from "vitest";
import { buildCalendar, escapeText, foldLine, icsUtc } from "./ics";

describe("ics", () => {
  it("escapes text", () => {
    expect(escapeText("Call Amina, re: shortlist; 3 CVs\nBring notes \\ ok")).toBe("Call Amina\\, re: shortlist\; 3 CVs\\nBring notes \\\\ ok");
  });

  it("folds long lines at 75 octets without splitting characters", () => {
    const line = `SUMMARY:${"Mahojiano ya Kazi — ".repeat(10)}`;
    const folded = foldLine(line);
    const enc = new TextEncoder();
    for (const part of folded.split("\r\n")) expect(enc.encode(part).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe(line);
  });

  it("writes timed and all-day events", () => {
    const ics = buildCalendar(
      "Recruta",
      [
        { uid: "interview-1@recruta", title: "Interview: Grace Muthoni", description: "Video · Finance Manager", when: { start: new Date("2026-11-12T11:00:00Z"), end: new Date("2026-11-12T12:00:00Z") } },
        { uid: "deadline-1@recruta", title: "Applications close: Finance Manager", when: { day: "2026-12-04" } },
      ],
      new Date("2026-11-10T09:00:00Z"),
    );
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20261112T110000Z\r\nDTEND:20261112T120000Z");
    expect(ics).toContain("DTSTART;VALUE=DATE:20261204\r\nDTEND;VALUE=DATE:20261205");
    expect(ics).toContain("DTSTAMP:20261110T090000Z");
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it("formats UTC times", () => {
    expect(icsUtc(new Date("2026-01-02T03:04:05.678Z"))).toBe("20260102T030405Z");
  });
});

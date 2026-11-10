import { describe, expect, it } from "vitest";
import { atTime, dayKey, formatLongDay, formatMonth, monthGrid, shiftMonth, startOfDay, weekRange } from "./calendar";

describe("calendar", () => {
  it("reads the Nairobi day of an instant", () => {
    expect(dayKey(new Date("2026-11-09T21:30:00Z"))).toBe("2026-11-10"); // 00:30 in Nairobi
    expect(dayKey(new Date("2026-11-10T20:59:00Z"))).toBe("2026-11-10"); // 23:59 in Nairobi
  });

  it("turns Nairobi days and times into instants", () => {
    expect(startOfDay("2026-11-10").toISOString()).toBe("2026-11-09T21:00:00.000Z");
    expect(atTime("2026-11-12", "14:00").toISOString()).toBe("2026-11-12T11:00:00.000Z");
  });

  it("builds a Monday-first month grid", () => {
    const weeks = monthGrid("2026-11");
    expect(weeks[0][0]).toBe("2026-10-26"); // 1 Nov 2026 is a Sunday
    expect(weeks[0][6]).toBe("2026-11-01");
    expect(weeks.at(-1)!.at(-1)).toBe("2026-12-06");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });

  it("finds the week and moves between months", () => {
    expect(weekRange("2026-11-12")).toEqual({ start: "2026-11-09", end: "2026-11-16" });
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  });

  it("formats for people", () => {
    expect(formatLongDay("2026-11-10")).toBe("Tuesday 10 November");
    expect(formatMonth("2026-11")).toBe("November 2026");
  });
});

import { describe, expect, it } from "vitest";
import { formatDate, formatTime } from "./dates";

describe("dates", () => {
  it("formats a date as 10 Nov 2026", () => {
    expect(formatDate("2026-11-10")).toBe("10 Nov 2026");
  });

  it("shows UTC instants in Nairobi time", () => {
    // 22:30 UTC on 9 Nov is 01:30 on 10 Nov in Nairobi.
    expect(formatDate(new Date("2026-11-09T22:30:00Z"))).toBe("10 Nov 2026");
    expect(formatTime(new Date("2026-11-10T11:20:00Z"))).toBe("14:20");
  });

  it("shows unknown values as an em dash", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatTime(undefined)).toBe("—");
    expect(formatDate("not a date")).toBe("—");
  });
});

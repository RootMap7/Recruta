import { describe, expect, it } from "vitest";
import { IDLE_LIMIT_MS, IDLE_REFRESH_MS, idleVerdict, safeNextPath } from "./idle";

const now = Date.UTC(2026, 10, 10, 12, 0, 0);

describe("idleVerdict", () => {
  it("expires a session with no activity cookie", () => {
    expect(idleVerdict(undefined, now)).toBe("expired");
    expect(idleVerdict("not-a-number", now)).toBe("expired");
  });

  it("expires after 12 hours idle", () => {
    expect(idleVerdict(String(now - IDLE_LIMIT_MS - 1), now)).toBe("expired");
  });

  it("refreshes the timestamp once it is a few minutes old", () => {
    expect(idleVerdict(String(now - IDLE_REFRESH_MS - 1), now)).toBe("refresh");
    expect(idleVerdict(String(now - IDLE_LIMIT_MS + 1000), now)).toBe("refresh");
  });

  it("leaves a recent timestamp alone", () => {
    expect(idleVerdict(String(now - 1000), now)).toBe("fresh");
  });

  it("does not trust a timestamp from the future", () => {
    expect(idleVerdict(String(now + 10 * 60_000), now)).toBe("expired");
  });
});

describe("safeNextPath", () => {
  it("keeps paths on this site", () => {
    expect(safeNextPath("/jobs/abc/pipeline")).toBe("/jobs/abc/pipeline");
  });

  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "jobs", "/login?next=/x", null])(
    "rejects %s",
    (next) => {
      expect(safeNextPath(next)).toBe("/dashboard");
    },
  );
});

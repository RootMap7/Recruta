import { describe, expect, it } from "vitest";
import { formatInvoiceNumber } from "./invoice-number";

describe("formatInvoiceNumber", () => {
  it("pads to three digits and uses the Nairobi year", () => {
    expect(formatInvoiceNumber("INV", 1, new Date("2026-11-10T09:00:00Z"))).toBe("INV-2026-001");
    expect(formatInvoiceNumber("RC", 1234, new Date("2026-11-10T09:00:00Z"))).toBe("RC-2026-1234");
  });

  it("is already next year in Nairobi at 22:00 UTC on 31 Dec", () => {
    expect(formatInvoiceNumber("INV", 7, new Date("2026-12-31T22:00:00Z"))).toBe("INV-2027-007");
  });
});

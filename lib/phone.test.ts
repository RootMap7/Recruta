import { describe, expect, it } from "vitest";
import { formatPhone, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it.each([
    ["0712 345 678", "+254712345678"],
    ["0712-345-678", "+254712345678"],
    ["712345678", "+254712345678"],
    ["254712345678", "+254712345678"],
    ["+254 712 345 678", "+254712345678"],
    ["0110 123 456", "+254110123456"],
    ["00254712345678", "+254712345678"],
    ["+256 772 123 456", "+256772123456"],
    ["+44 20 7946 0958", "+442079460958"],
  ])("%s → %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each(["", "12345", "0812 345 678", "+254 12 345", "call me", "+0123456789"])("rejects %j", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe("formatPhone", () => {
  it("groups Kenyan numbers", () => {
    expect(formatPhone("+254712345678")).toBe("+254 712 345 678");
  });

  it("leaves other numbers as stored and shows unknown as a dash", () => {
    expect(formatPhone("+442079460958")).toBe("+442079460958");
    expect(formatPhone(null)).toBe("—");
  });
});

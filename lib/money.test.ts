import { describe, expect, it } from "vitest";
import { formatFeeTerms, formatMoney, formatMoneyCompact, moneyInputValue, parseMoneyInput } from "./money";

describe("formatMoney", () => {
  it("formats whole KES with a code, a space and comma thousands", () => {
    expect(formatMoney({ amountMinor: 42_000_000, currency: "KES" })).toBe("KES 420,000");
  });

  it("keeps cents only when there are some", () => {
    expect(formatMoney({ amountMinor: 320_050, currency: "USD" })).toBe("USD 3,200.50");
  });

  it("shows an em dash for unknown amounts", () => {
    expect(formatMoney(null)).toBe("—");
    expect(formatMoney(undefined)).toBe("—");
  });
});

describe("formatFeeTerms", () => {
  it("states a percentage fee", () => {
    expect(formatFeeTerms({ feeType: "percent", feePercentBps: 1500, feeFixedMinor: null, feeCurrency: "KES" })).toBe(
      "15% of annual salary",
    );
    expect(formatFeeTerms({ feeType: "percent", feePercentBps: 1250, feeFixedMinor: null, feeCurrency: "KES" })).toBe(
      "12.5% of annual salary",
    );
  });

  it("states a fixed fee with its currency", () => {
    expect(formatFeeTerms({ feeType: "fixed", feePercentBps: null, feeFixedMinor: 320_000, feeCurrency: "USD" })).toBe(
      "USD 3,200 fixed fee",
    );
  });
});

describe("parseMoneyInput", () => {
  it.each([
    ["200,000", 20_000_000],
    ["200000", 20_000_000],
    ["3,200.5", 320_050],
    ["3200.50", 320_050],
    ["KES 1,000", 100_000],
    ["0", 0],
  ])("%s → %i cents", (input, minor) => {
    expect(parseMoneyInput(input)).toBe(minor);
  });

  it.each(["", "-5", "12.345", "abc", "1.2.3"])("rejects %j", (input) => {
    expect(parseMoneyInput(input)).toBeNull();
  });

  it("round-trips through the input format", () => {
    expect(moneyInputValue(20_000_000)).toBe("200,000");
    expect(parseMoneyInput(moneyInputValue(320_050))).toBe(320_050);
  });
});

describe("formatMoneyCompact", () => {
  it.each([
    [84_000_000, "KES 840k"],
    [120_000_000, "KES 1.2M"],
    [320_000, "KES 3,200"],
    [0, "KES 0"],
  ])("%i cents → %s", (amountMinor, text) => {
    expect(formatMoneyCompact({ amountMinor, currency: "KES" })).toBe(text);
  });
});

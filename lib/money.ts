export const CURRENCIES = ["KES", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Money is stored as integer minor units (cents) with a currency code. */
export type Money = { amountMinor: number; currency: Currency };

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(fractionDigits: number) {
  const key = String(fractionDigits);
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat("en-KE", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    formatters.set(key, f);
  }
  return f;
}

/**
 * "KES 420,000" or "USD 3,200.50". Whole amounts drop the cents.
 * Unknown amounts show as an em dash.
 */
export function formatMoney(money: Money | null | undefined): string {
  if (!money || !Number.isFinite(money.amountMinor)) return "—";
  const major = money.amountMinor / 100;
  const digits = money.amountMinor % 100 === 0 ? 0 : 2;
  return `${money.currency} ${formatter(digits).format(major)}`;
}

/** "15% of annual salary" or "KES 200,000 fixed fee". */
export function formatFeeTerms(fee: {
  feeType: "percent" | "fixed";
  feePercentBps: number | null;
  feeFixedMinor: number | null;
  feeCurrency: Currency;
}): string {
  if (fee.feeType === "percent") {
    if (fee.feePercentBps == null) return "—";
    const pct = fee.feePercentBps / 100;
    return `${pct}% of annual salary`;
  }
  if (fee.feeFixedMinor == null) return "—";
  return `${formatMoney({ amountMinor: fee.feeFixedMinor, currency: fee.feeCurrency })} fixed fee`;
}

/**
 * Parse an amount someone typed ("200,000", "3200.50", "KES 1,000") into minor units.
 * Returns null if it isn't a non-negative amount with at most two decimals.
 */
export function parseMoneyInput(input: string): number | null {
  const cleaned = input.trim().replace(/^(KES|USD)\s*/i, "").replace(/[,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, fraction = ""] = cleaned.split(".");
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(minor) ? minor : null;
}

/** The amount as it should appear in an input: "200,000" or "3,200.50". */
export function moneyInputValue(amountMinor: number | null | undefined): string {
  if (amountMinor == null) return "";
  return formatMoney({ amountMinor, currency: "KES" }).replace(/^KES /, "");
}

/** "KES 840k", "KES 1.2M", "USD 3,200": for stat tiles, where the size matters more than the cents. */
export function formatMoneyCompact(money: Money): string {
  const major = money.amountMinor / 100;
  const abs = Math.abs(major);
  if (abs >= 1_000_000) return `${money.currency} ${trim(major / 1_000_000)}M`;
  if (abs >= 10_000) return `${money.currency} ${trim(major / 1_000)}k`;
  return formatMoney({ ...money, amountMinor: Math.round(major) * 100 });
}

function trim(n: number) {
  return (Math.round(n * 10) / 10).toString();
}

import { TIME_ZONE } from "./dates.ts";

const yearFormat = new Intl.DateTimeFormat("en-GB", { year: "numeric", timeZone: TIME_ZONE });

/** "INV-2026-001": prefix, the Nairobi year the invoice is issued in, and a number padded to three digits. */
export function formatInvoiceNumber(prefix: string, sequence: number, issuedAt: Date = new Date()): string {
  return `${prefix}-${yearFormat.format(issuedAt)}-${String(sequence).padStart(3, "0")}`;
}

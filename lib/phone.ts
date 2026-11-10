/**
 * Turn what people type into E.164. Kenyan numbers are the default:
 * "0712 345 678", "712345678", "254712345678" and "+254 712 345 678" all become +254712345678.
 * Other countries need a leading +. Returns null when it can't be a phone number.
 */
export function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const hasPlus = trimmed.startsWith("+") || trimmed.startsWith("00");
  const digits = trimmed.replace(/\D/g, "").replace(/^00/, "");

  let e164: string;
  if (hasPlus) e164 = `+${digits}`;
  else if (/^0[17]\d{8}$/.test(digits)) e164 = `+254${digits.slice(1)}`;
  else if (/^[17]\d{8}$/.test(digits)) e164 = `+254${digits}`;
  else if (/^254[17]\d{8}$/.test(digits)) e164 = `+${digits}`;
  else return null;

  if (e164.startsWith("+254") && !/^\+254[17]\d{8}$/.test(e164)) return null;
  return /^\+[1-9]\d{6,14}$/.test(e164) ? e164 : null;
}

/** "+254 712 345 678" for Kenyan numbers; other numbers as stored. Unknown shows as an em dash. */
export function formatPhone(e164: string | null | undefined): string {
  if (!e164) return "—";
  const ke = /^\+254(\d{3})(\d{3})(\d{3})$/.exec(e164);
  return ke ? `+254 ${ke[1]} ${ke[2]} ${ke[3]}` : e164;
}

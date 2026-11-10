import { normalizePhone } from "../phone.ts";

export type CvContacts = {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  linkedinUrl: string | null;
};

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
// Digit runs with the separators people use: +254 712 345 678, 0712-345-678, (0712) 345678.
const PHONE = /(?:\+|00)?\(?\d[\d\s().-]{7,17}\d/g;
const LINKEDIN = /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_%-]+\/?/i;

const NOT_A_NAME = /curriculum|vitae|resume|résumé|\bcv\b|profile|summary|objective|contact|address|email|phone|tel\b|mobile|p\.?\s*o\.?\s*box|nairobi|kenya|@|\d/i;

function titleCase(s: string) {
  return s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

/** A plausible person's name: 2 to 4 words of letters, apostrophes and hyphens. */
function asName(line: string): string | null {
  const cleaned = line.replace(/^(name|full name)\s*[:-]\s*/i, "").replace(/[|•·,]+$/g, "").trim();
  if (cleaned.length < 4 || cleaned.length > 50 || NOT_A_NAME.test(cleaned)) return null;
  const words = cleaned.split(/\s+/);
  if (words.length < 2 || words.length > 4 || !words.every((w) => /^\p{L}[\p{L}'.-]*$/u.test(w))) return null;
  return cleaned === cleaned.toUpperCase() ? titleCase(cleaned) : cleaned;
}

/** "Wanjiru_Kamau-CV (2).pdf" → "Wanjiru Kamau" */
export function nameFromFileName(fileName: string): string | null {
  const base = fileName
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/\(\d+\)/g, " ")
    .replace(/[_.-]+/g, " ")
    .replace(/\b(cv|resume|curriculum|vitae|updated|final|new|copy|of|\d+)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return asName(base.toLowerCase() === base ? titleCase(base) : base);
}

/**
 * Contact details from the top of a CV's text, by pattern, with no AI call. Kenyan numbers are
 * the default for phones. The name is a best guess the recruiter can correct.
 */
export function extractContacts(text: string, fileName: string): CvContacts {
  const head = text.slice(0, 4000);
  const email = head.match(EMAIL)?.[0].toLowerCase() ?? text.match(EMAIL)?.[0].toLowerCase() ?? null;

  let phone: string | null = null;
  for (const match of head.matchAll(PHONE)) {
    phone = normalizePhone(match[0]);
    if (phone) break;
  }

  const linkedin = head.match(LINKEDIN)?.[0] ?? null;
  const linkedinUrl = linkedin ? `https://www.${linkedin.replace(/^https?:\/\//i, "").replace(/^(?:[a-z]{2,3}\.)?/i, "").replace(/\/$/, "")}` : null;

  const lines = head.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 12);
  const fromText = lines.map(asName).find((n): n is string => n !== null) ?? null;

  return { fullName: fromText ?? nameFromFileName(fileName), email, phone, linkedinUrl };
}

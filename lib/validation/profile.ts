import { z } from "zod";
import { formatPhone, normalizePhone } from "../phone.ts";

// The recruiter's profile form: strings in, what the database stores out. Every field is
// optional so it can be filled in over time; whatever is given must be valid.

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .transform((v) => v || null);

const pattern = (re: RegExp, message: string, normalise: (v: string) => string = (v) => v) =>
  z
    .string()
    .transform((v) => normalise(v.trim()))
    .refine((v) => !v || re.test(v), message)
    .transform((v) => v || null);

const digits = (v: string) => v.replace(/[\s-]/g, "");

export const profileSchema = z
  .object({
    fullName: text(120),
    username: pattern(/^[a-z0-9._]{3,30}$/, "Use 3 to 30 lowercase letters, numbers, dots or underscores", (v) => v.toLowerCase()),
    jobTitle: text(120),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .refine((v) => !v || z.email().safeParse(v).success, "Enter a full email address, like you@example.com")
      .transform((v) => v || null),
    phone: z
      .string()
      .refine((v) => !v.trim() || normalizePhone(v) !== null, "Enter a number like 0712 345 678 or +254 712 345 678")
      .transform((v) => normalizePhone(v)),
    tradingName: text(160),
    // KRA PINs: A (individuals) or P (companies), nine digits, a letter.
    kraPin: pattern(/^[AP]\d{9}[A-Z]$/, "Enter the KRA PIN as on your certificate, like A012345678Z", (v) => v.toUpperCase().replace(/\s/g, "")),
    vatRegistered: z.boolean(),
    physicalAddress: text(300),
    postalAddress: text(120),
    website: pattern(/^https?:\/\/[^\s]+\.[^\s]+$/i, "Enter the full web address, like https://example.co.ke", (v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v)),
    mpesaPaybill: pattern(/^\d{5,7}$/, "A Paybill number is 5 to 7 digits", digits),
    mpesaAccountRef: text(40),
    mpesaTill: pattern(/^\d{5,7}$/, "A Till number is 5 to 7 digits", digits),
    bankName: text(120),
    bankBranch: text(120),
    bankAccountName: text(160),
    bankAccountNumber: pattern(/^\d{6,20}$/, "Enter the account number as digits only", digits),
    bankSwift: pattern(/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/, "A SWIFT code is 8 or 11 letters and numbers, like KCBLKENX", (v) => v.toUpperCase().replace(/\s/g, "")),
    invoicePrefix: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{1,10}$/, "Use up to 10 letters, numbers or dashes, like INV"),
    nextInvoiceNumber: z
      .string()
      .trim()
      .regex(/^\d{1,6}$/, "Enter the next invoice number as a whole number")
      .transform(Number)
      .refine((n) => n >= 1, "Invoice numbers start at 1"),
  })
  .superRefine((v, ctx) => {
    if (v.mpesaPaybill && !v.mpesaAccountRef) {
      ctx.addIssue({ code: "custom", path: ["mpesaAccountRef"], message: "Say what clients should enter as the account, e.g. their company name or the invoice number" });
    }
    if (v.vatRegistered && !v.kraPin) {
      ctx.addIssue({ code: "custom", path: ["kraPin"], message: "VAT invoices need your KRA PIN" });
    }
  });

export type ProfileFormValues = z.input<typeof profileSchema>;
export type ProfileInput = z.output<typeof profileSchema>;

type Stored = { [K in keyof ProfileInput]: ProfileInput[K] };

/** A saved profile (or none yet) as the strings the form edits. */
export function profileToFormValues(p: Partial<Stored> | null): ProfileFormValues {
  const s = (v: string | null | undefined) => v ?? "";
  return {
    fullName: s(p?.fullName),
    username: s(p?.username),
    jobTitle: s(p?.jobTitle),
    email: s(p?.email),
    phone: p?.phone ? formatPhone(p.phone) : "",
    tradingName: s(p?.tradingName),
    kraPin: s(p?.kraPin),
    vatRegistered: p?.vatRegistered ?? false,
    physicalAddress: s(p?.physicalAddress),
    postalAddress: s(p?.postalAddress),
    website: s(p?.website),
    mpesaPaybill: s(p?.mpesaPaybill),
    mpesaAccountRef: s(p?.mpesaAccountRef),
    mpesaTill: s(p?.mpesaTill),
    bankName: s(p?.bankName),
    bankBranch: s(p?.bankBranch),
    bankAccountName: s(p?.bankAccountName),
    bankAccountNumber: s(p?.bankAccountNumber),
    bankSwift: s(p?.bankSwift),
    invoicePrefix: p?.invoicePrefix ?? "INV",
    nextInvoiceNumber: String(p?.nextInvoiceNumber ?? 1),
  };
}

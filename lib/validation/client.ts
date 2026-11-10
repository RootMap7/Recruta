import { z } from "zod";
import { CURRENCIES, moneyInputValue, parseMoneyInput } from "../money.ts";
import { formatPhone, normalizePhone } from "../phone.ts";

// One schema for the form (in the browser) and the server action. Inputs are the strings a
// form holds; the output is what the database stores.

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .transform((v) => v || null);

const wholeDays = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, `Enter ${label} as a whole number of days`)
    .transform(Number)
    .refine((n) => n <= 365, `Enter ${label} of 365 days or fewer`);

export const contactSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Enter the contact's name").max(120, "Keep the name under 120 characters"),
  role: optionalText(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => !v || z.email().safeParse(v).success, "Enter a full email address, like amina@company.co.ke")
    .transform((v) => v || null),
  phone: z
    .string()
    .refine((v) => !v.trim() || normalizePhone(v) !== null, "Enter a number like 0712 345 678 or +254 712 345 678")
    .transform((v) => normalizePhone(v)),
});

export const clientSchema = z
  .object({
    companyName: z.string().trim().min(1, "Enter the company name").max(160, "Keep the name under 160 characters"),
    industry: optionalText(120),
    location: optionalText(120),
    notes: optionalText(5000),
    feeType: z.enum(["percent", "fixed"]),
    feePercent: z.string().trim(),
    feeFixedAmount: z.string().trim(),
    feeCurrency: z.enum(CURRENCIES),
    paymentTermsDays: wholeDays("payment terms"),
    guaranteeDays: wholeDays("the guarantee period"),
    contacts: z.array(contactSchema).max(20, "Add 20 contacts at most"),
  })
  .transform((v, ctx) => {
    let feePercentBps: number | null = null;
    let feeFixedMinor: number | null = null;
    if (v.feeType === "percent") {
      const pct = Number(v.feePercent.replace("%", ""));
      if (!/^\d{1,3}(\.\d{1,2})?%?$/.test(v.feePercent) || pct <= 0 || pct > 100) {
        ctx.addIssue({ code: "custom", path: ["feePercent"], message: "Enter a percentage between 0 and 100, like 15" });
        return z.NEVER;
      }
      feePercentBps = Math.round(pct * 100);
    } else {
      feeFixedMinor = parseMoneyInput(v.feeFixedAmount);
      if (feeFixedMinor === null || feeFixedMinor === 0) {
        ctx.addIssue({ code: "custom", path: ["feeFixedAmount"], message: "Enter the fee as an amount, like 200,000" });
        return z.NEVER;
      }
    }
    return {
      companyName: v.companyName,
      industry: v.industry,
      location: v.location,
      notes: v.notes,
      feeType: v.feeType,
      feePercentBps,
      feeFixedMinor,
      feeCurrency: v.feeCurrency,
      paymentTermsDays: v.paymentTermsDays,
      guaranteeDays: v.guaranteeDays,
      contacts: v.contacts,
    };
  });

export type ClientFormValues = z.input<typeof clientSchema>;
export type ClientInput = z.output<typeof clientSchema>;

export { emptyClient, emptyContact } from "./client-defaults.ts";

/** A saved client and its contacts, as the strings the form edits. */
export function clientToFormValues(
  client: {
    companyName: string;
    industry: string | null;
    location: string | null;
    notes: string | null;
    feeType: "percent" | "fixed";
    feePercentBps: number | null;
    feeFixedMinor: number | null;
    feeCurrency: (typeof CURRENCIES)[number];
    paymentTermsDays: number;
    guaranteeDays: number;
  },
  contacts: { id: string; name: string; role: string | null; email: string | null; phone: string | null }[],
): ClientFormValues {
  return {
    companyName: client.companyName,
    industry: client.industry ?? "",
    location: client.location ?? "",
    notes: client.notes ?? "",
    feeType: client.feeType,
    feePercent: client.feePercentBps == null ? "" : String(client.feePercentBps / 100),
    feeFixedAmount: moneyInputValue(client.feeFixedMinor),
    feeCurrency: client.feeCurrency,
    paymentTermsDays: String(client.paymentTermsDays),
    guaranteeDays: String(client.guaranteeDays),
    contacts: contacts.map((c) => ({ id: c.id, name: c.name, role: c.role ?? "", email: c.email ?? "", phone: formatPhoneForInput(c.phone) })),
  };
}

function formatPhoneForInput(e164: string | null) {
  return e164 ? formatPhone(e164) : "";
}

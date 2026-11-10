import { describe, expect, it } from "vitest";
import { profileSchema, profileToFormValues } from "./profile";

const empty = profileToFormValues(null);

describe("profileSchema", () => {
  it("accepts an empty profile: everything can be filled in later", () => {
    expect(profileSchema.parse(empty)).toMatchObject({ fullName: null, kraPin: null, invoicePrefix: "INV", nextInvoiceNumber: 1 });
  });

  it("tidies what people type", () => {
    const out = profileSchema.parse({
      ...empty,
      username: "Kevin.Ngaru",
      phone: "0712 345 678",
      kraPin: "a012345678z",
      website: "recruta.co.ke",
      mpesaPaybill: "247 247",
      mpesaAccountRef: "Client name",
      bankSwift: "kcblkenx",
      bankAccountNumber: "1234-5678-90",
      invoicePrefix: "rec",
    });
    expect(out).toMatchObject({
      username: "kevin.ngaru",
      phone: "+254712345678",
      kraPin: "A012345678Z",
      website: "https://recruta.co.ke",
      mpesaPaybill: "247247",
      bankSwift: "KCBLKENX",
      bankAccountNumber: "1234567890",
      invoicePrefix: "REC",
    });
  });

  it("says what to fix", () => {
    const result = profileSchema.safeParse({ ...empty, kraPin: "12345", mpesaTill: "12", bankSwift: "KCB", username: "a b", nextInvoiceNumber: "0" });
    const messages = Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join("."), i.message]));
    expect(messages).toMatchObject({
      kraPin: "Enter the KRA PIN as on your certificate, like A012345678Z",
      mpesaTill: "A Till number is 5 to 7 digits",
      bankSwift: "A SWIFT code is 8 or 11 letters and numbers, like KCBLKENX",
      username: "Use 3 to 30 lowercase letters, numbers, dots or underscores",
      nextInvoiceNumber: "Invoice numbers start at 1",
    });
  });

  it("asks for an account reference with a Paybill, and a PIN when VAT-registered", () => {
    const result = profileSchema.safeParse({ ...empty, mpesaPaybill: "247247", vatRegistered: true });
    expect(result.error?.issues.map((i) => i.path.join("."))).toEqual(["mpesaAccountRef", "kraPin"]);
  });

  it("round-trips a saved profile through the form", () => {
    const saved = profileSchema.parse({ ...empty, fullName: "Kevin Ngaru", phone: "+254712345678", kraPin: "A012345678Z" });
    expect(profileSchema.parse(profileToFormValues(saved))).toEqual(saved);
  });
});

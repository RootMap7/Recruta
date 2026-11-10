import { describe, expect, it } from "vitest";
import { clientSchema, clientToFormValues, emptyClient, type ClientFormValues } from "./client";

const valid: ClientFormValues = {
  ...emptyClient,
  companyName: "  Mwangaza Distributors Ltd ",
  location: "Nairobi",
  contacts: [{ name: "Amina Wanjiku", role: "Head of People", email: "Amina@Example.com", phone: "0700 000 001" }],
};

describe("clientSchema", () => {
  it("turns form strings into what the database stores", () => {
    const out = clientSchema.parse(valid);
    expect(out).toMatchObject({
      companyName: "Mwangaza Distributors Ltd",
      industry: null,
      location: "Nairobi",
      feeType: "percent",
      feePercentBps: 1500,
      feeFixedMinor: null,
      paymentTermsDays: 30,
      guaranteeDays: 90,
    });
    expect(out.contacts[0]).toMatchObject({ email: "amina@example.com", phone: "+254700000001", role: "Head of People" });
    expect(out).not.toHaveProperty("feePercent");
  });

  it("stores a fixed fee in cents", () => {
    const out = clientSchema.parse({ ...valid, feeType: "fixed", feeFixedAmount: "250,000", feeCurrency: "USD" });
    expect(out).toMatchObject({ feePercentBps: null, feeFixedMinor: 25_000_000, feeCurrency: "USD" });
  });

  it("says what to fix, field by field", () => {
    const result = clientSchema.safeParse({
      ...valid,
      companyName: "",
      feePercent: "150",
      contacts: [{ name: "", role: "", email: "amina@", phone: "12" }],
    });
    expect(result.success).toBe(false);
    const messages = Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join("."), i.message]));
    expect(messages).toMatchObject({
      companyName: "Enter the company name",
      "contacts.0.name": "Enter the contact's name",
      "contacts.0.email": "Enter a full email address, like amina@company.co.ke",
      "contacts.0.phone": "Enter a number like 0712 345 678 or +254 712 345 678",
    });
  });

  it("checks the fee once the other fields are valid", () => {
    const result = clientSchema.safeParse({ ...valid, feePercent: "150" });
    expect(result.error?.issues[0]).toMatchObject({ path: ["feePercent"] });
  });

  it("allows a contact with no email or phone", () => {
    const out = clientSchema.parse({ ...valid, contacts: [{ name: "Juma", role: "", email: "", phone: "" }] });
    expect(out.contacts[0]).toMatchObject({ email: null, phone: null, role: null });
  });
});

describe("clientToFormValues", () => {
  it("round-trips a saved client through the form", () => {
    const saved = clientSchema.parse(valid);
    const form = clientToFormValues(saved, saved.contacts.map((c, i) => ({ ...c, id: `id-${i}` })));
    expect(form.feePercent).toBe("15");
    expect(form.contacts[0].phone).toBe("+254 700 000 001");
    const again = clientSchema.parse(form);
    expect(again).toMatchObject({ ...saved, contacts: [{ ...saved.contacts[0], id: "id-0" }] });
  });
});

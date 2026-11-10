// Kept apart from the Zod schema so the form can load without pulling Zod into the first page load.
import type { ClientFormValues } from "./client.ts";

export const emptyContact: ClientFormValues["contacts"][number] = { name: "", role: "", email: "", phone: "" };

export const emptyClient: ClientFormValues = {
  companyName: "",
  industry: "",
  location: "",
  notes: "",
  feeType: "percent",
  feePercent: "15",
  feeFixedAmount: "",
  feeCurrency: "KES",
  paymentTermsDays: "30",
  guaranteeDays: "90",
  contacts: [emptyContact],
};

import { sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { currency, id, minor, timestamps } from "./common.ts";

export const feeType = pgEnum("fee_type", ["percent", "fixed"]);

export const clients = pgTable(
  "clients",
  {
    id: id(),
    companyName: text("company_name").notNull(),
    industry: text("industry"),
    location: text("location"),
    feeType: feeType("fee_type").notNull().default("percent"),
    /** Percentage of annual salary, in basis points: 15% is 1500. */
    feePercentBps: integer("fee_percent_bps"),
    feeFixedMinor: minor("fee_fixed_minor"),
    feeCurrency: currency("fee_currency").notNull().default("KES"),
    paymentTermsDays: integer("payment_terms_days").notNull().default(30),
    guaranteeDays: integer("guarantee_days").notNull().default(90),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [
    index("clients_company_name_idx").on(t.companyName),
    check(
      "clients_fee_terms_check",
      sql`(${t.feeType} = 'percent' and ${t.feePercentBps} between 0 and 10000)
       or (${t.feeType} = 'fixed' and ${t.feeFixedMinor} >= 0)`,
    ),
    check("clients_terms_positive_check", sql`${t.paymentTermsDays} >= 0 and ${t.guaranteeDays} >= 0`),
  ],
).enableRLS();

export const clientContacts = pgTable(
  "client_contacts",
  {
    id: id(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role"),
    email: text("email"),
    /** E.164, e.g. +254712345678. Formatted for display at the edge. */
    phone: text("phone"),
    ...timestamps,
  },
  (t) => [index("client_contacts_client_id_idx").on(t.clientId)],
).enableRLS();

import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgEnum, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { id, timestamps, utc } from "./common.ts";

export const templateKind = pgEnum("template_kind", ["email", "ad", "interview"]);
/** What a reminder on the schedule is. Interviews live in their own table. */
export const reminderKind = pgEnum("reminder_kind", ["client_call", "follow_up", "deadline", "other"]);
export const entityType = pgEnum("entity_type", [
  "client",
  "job",
  "candidate",
  "application",
  "interview",
  "summary",
  "submission",
  "placement",
  "invoice",
]);

export const templates = pgTable(
  "templates",
  {
    id: id(),
    kind: templateKind("kind").notNull(),
    name: text("name").notNull(),
    body: text("body").notNull(),
    ...timestamps,
  },
  (t) => [index("templates_kind_idx").on(t.kind)],
).enableRLS();

export const reminders = pgTable(
  "reminders",
  {
    id: id(),
    dueAt: utc("due_at").notNull(),
    title: text("title").notNull(),
    kind: reminderKind("kind").notNull().default("other"),
    notes: text("notes"),
    relatedType: entityType("related_type"),
    relatedId: uuid("related_id"),
    done: boolean("done").notNull().default(false),
    ...timestamps,
  },
  (t) => [
    // Today's reminders: open ones by due time.
    index("reminders_open_due_at_idx").on(t.dueAt).where(sql`not ${t.done}`),
    index("reminders_related_idx").on(t.relatedType, t.relatedId),
  ],
).enableRLS();

/** What happened, for the candidate drawer and client history. Never holds CV text or contact details. */
export const activityLog = pgTable(
  "activity_log",
  {
    id: id(),
    entityType: entityType("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    action: text("action").notNull(),
    details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
    ...timestamps,
  },
  (t) => [index("activity_log_entity_idx").on(t.entityType, t.entityId, t.createdAt)],
).enableRLS();

/**
 * The private calendar subscription link (iCalendar feed). Only a SHA-256 hash of the token
 * is stored, so the link can't be rebuilt from the database; creating a new one replaces it.
 */
export const calendarFeeds = pgTable(
  "calendar_feeds",
  {
    id: id(),
    tokenHash: text("token_hash").notNull(),
    /** Whether events show candidates' names, or only the job. */
    includeNames: boolean("include_names").notNull().default(true),
    lastFetchedAt: utc("last_fetched_at"),
    ...timestamps,
  },
  (t) => [uniqueIndex("calendar_feeds_token_hash_idx").on(t.tokenHash)],
).enableRLS();

/**
 * The recruiter's own details: shown in the app, on candidate summaries and packs, and on
 * invoices. One row, since Recruta has one user.
 */
export const recruiterProfile = pgTable(
  "recruiter_profile",
  {
    id: id(),
    /** Always true: a unique index on it allows exactly one row. */
    singleton: boolean("singleton").notNull().default(true),
    fullName: text("full_name"),
    username: text("username"),
    jobTitle: text("job_title"),
    /** The recruiter's own photo in the private photos bucket. Candidates never have one. */
    photoPath: text("photo_path"),
    email: text("email"),
    phone: text("phone"),
    tradingName: text("trading_name"),
    kraPin: text("kra_pin"),
    vatRegistered: boolean("vat_registered").notNull().default(false),
    physicalAddress: text("physical_address"),
    postalAddress: text("postal_address"),
    website: text("website"),
    mpesaPaybill: text("mpesa_paybill"),
    mpesaAccountRef: text("mpesa_account_ref"),
    mpesaTill: text("mpesa_till"),
    bankName: text("bank_name"),
    bankBranch: text("bank_branch"),
    bankAccountName: text("bank_account_name"),
    bankAccountNumber: text("bank_account_number"),
    bankSwift: text("bank_swift"),
    invoicePrefix: text("invoice_prefix").notNull().default("INV"),
    nextInvoiceNumber: integer("next_invoice_number").notNull().default(1),
    ...timestamps,
  },
  (t) => [uniqueIndex("recruiter_profile_singleton_idx").on(t.singleton)],
).enableRLS();

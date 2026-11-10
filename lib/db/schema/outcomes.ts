import { sql } from "drizzle-orm";
import { check, date, index, integer, pgEnum, pgTable, primaryKey, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { clientContacts } from "./clients.ts";
import { currency, id, minor, timestamps, utc } from "./common.ts";
import { jobs } from "./jobs.ts";
import { applications } from "./pipeline.ts";

export const invoiceStatus = pgEnum("invoice_status", ["draft", "sent", "paid", "overdue"]);

/** A shortlist pack sent to a client. Protects fee ownership, so it is never cascaded away by a job. */
export const submissions = pgTable(
  "submissions",
  {
    id: id(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "restrict" }),
    sentToContactId: uuid("sent_to_contact_id").references(() => clientContacts.id, { onDelete: "set null" }),
    sentAt: utc("sent_at"),
    packFilePath: text("pack_file_path"),
    ...timestamps,
  },
  (t) => [index("submissions_job_id_idx").on(t.jobId), index("submissions_sent_to_contact_id_idx").on(t.sentToContactId)],
).enableRLS();

/** Which candidates were in a pack, in order. A table rather than a JSON list, so it can be joined. */
export const submissionApplications = pgTable(
  "submission_applications",
  {
    submissionId: uuid("submission_id")
      .notNull()
      .references(() => submissions.id, { onDelete: "cascade" }),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.submissionId, t.applicationId] }),
    index("submission_applications_application_id_idx").on(t.applicationId),
  ],
).enableRLS();

export const placements = pgTable(
  "placements",
  {
    id: id(),
    // Set null, not cascade: erasing a candidate must not delete a placement the fee rests on.
    applicationId: uuid("application_id").references(() => applications.id, { onDelete: "set null" }),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "restrict" }),
    offerSalaryMinor: minor("offer_salary_minor"),
    startDate: date("start_date"),
    feeAmountMinor: minor("fee_amount_minor"),
    currency: currency("currency").notNull().default("KES"),
    guaranteeEnd: date("guarantee_end"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("placements_application_id_idx").on(t.applicationId).where(sql`${t.applicationId} is not null`),
    index("placements_job_id_idx").on(t.jobId),
    index("placements_guarantee_end_idx").on(t.guaranteeEnd),
  ],
).enableRLS();

export const invoices = pgTable(
  "invoices",
  {
    id: id(),
    placementId: uuid("placement_id")
      .notNull()
      .references(() => placements.id, { onDelete: "restrict" }),
    number: text("number").notNull(),
    issueDate: date("issue_date").notNull(),
    dueDate: date("due_date").notNull(),
    amountMinor: minor("amount_minor").notNull(),
    currency: currency("currency").notNull().default("KES"),
    status: invoiceStatus("status").notNull().default("draft"),
    /** Snapshot taken when issued: invoices are kept after a candidate is erased. */
    candidateName: text("candidate_name"),
    roleTitle: text("role_title"),
    filePath: text("file_path"),
    paidAt: utc("paid_at"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("invoices_number_idx").on(t.number),
    index("invoices_placement_id_idx").on(t.placementId),
    index("invoices_status_due_date_idx").on(t.status, t.dueDate),
    check("invoices_amount_check", sql`${t.amountMinor} >= 0`),
    check("invoices_dates_check", sql`${t.dueDate} >= ${t.issueDate}`),
  ],
).enableRLS();

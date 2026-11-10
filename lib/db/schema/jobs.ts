import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, jsonb, pgEnum, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { clients } from "./clients.ts";
import { currency, id, minor, timestamps, utc } from "./common.ts";

export const workMode = pgEnum("work_mode", ["onsite", "hybrid", "remote"]);
export const jobStatus = pgEnum("job_status", ["draft", "open", "on_hold", "filled", "closed"]);
export const salaryPeriod = pgEnum("salary_period", ["monthly", "annual"]);
export const adKind = pgEnum("ad_kind", ["linkedin", "social"]);
export const adTone = pgEnum("ad_tone", ["professional", "friendly"]);
export const draftStatus = pgEnum("draft_status", ["draft", "approved"]);

export const jobs = pgTable(
  "jobs",
  {
    id: id(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    location: text("location"),
    workMode: workMode("work_mode"),
    employmentType: text("employment_type"),
    salaryMinMinor: minor("salary_min_minor"),
    salaryMaxMinor: minor("salary_max_minor"),
    salaryCurrency: currency("salary_currency").notNull().default("KES"),
    /** Kenyan salaries are usually quoted monthly; fees are a share of annual pay. */
    salaryPeriod: salaryPeriod("salary_period").notNull().default("monthly"),
    mustHaves: jsonb("must_haves").$type<string[]>().notNull().default([]),
    niceToHaves: jsonb("nice_to_haves").$type<string[]>().notNull().default([]),
    minYears: integer("min_years"),
    qualifications: jsonb("qualifications").$type<string[]>().notNull().default([]),
    responsibilities: jsonb("responsibilities").$type<string[]>().notNull().default([]),
    benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
    /** As the client said it: "Immediate", "January 2027". */
    startDate: text("start_date"),
    deadline: date("deadline"),
    confidential: boolean("confidential").notNull().default(false),
    status: jobStatus("status").notNull().default("draft"),
    rawBriefText: text("raw_brief_text"),
    questionsForClient: jsonb("questions_for_client").$type<string[]>().notNull().default([]),
    applySlug: text("apply_slug").notNull(),
    /** Provenance of the extracted brief (AI output), and when the recruiter approved it. */
    briefModel: text("brief_model"),
    briefPromptVersion: text("brief_prompt_version"),
    briefApprovedAt: utc("brief_approved_at"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("jobs_apply_slug_idx").on(t.applySlug),
    index("jobs_client_id_idx").on(t.clientId),
    index("jobs_status_idx").on(t.status),
    index("jobs_deadline_idx").on(t.deadline),
    check(
      "jobs_salary_range_check",
      sql`${t.salaryMinMinor} is null or ${t.salaryMaxMinor} is null or ${t.salaryMinMinor} <= ${t.salaryMaxMinor}`,
    ),
  ],
).enableRLS();

export const jobAds = pgTable(
  "job_ads",
  {
    id: id(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    kind: adKind("kind").notNull(),
    tone: adTone("tone").notNull().default("professional"),
    content: text("content").notNull(),
    hashtags: jsonb("hashtags").$type<string[]>().notNull().default([]),
    isCurrent: boolean("is_current").notNull().default(false),
    status: draftStatus("status").notNull().default("draft"),
    approvedAt: utc("approved_at"),
    model: text("model"),
    promptVersion: text("prompt_version"),
    ...timestamps,
  },
  (t) => [
    index("job_ads_job_id_idx").on(t.jobId),
    // One current version of each kind per job.
    uniqueIndex("job_ads_current_idx").on(t.jobId, t.kind).where(sql`${t.isCurrent}`),
  ],
).enableRLS();

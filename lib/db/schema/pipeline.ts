import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { STAGES } from "../../stages.ts";
import { candidates } from "./candidates.ts";
import { currency, id, minor, timestamps, utc } from "./common.ts";
import { draftStatus, jobs } from "./jobs.ts";

export const stage = pgEnum("stage", STAGES);
export const interviewType = pgEnum("interview_type", ["phone", "video", "in_person"]);

/** Output of screen_cv (spec 5.3). Validated with the Zod schema in lib/ai/schemas.ts. */
export type Screening = {
  score: number;
  requirements: { requirement: string; type: "must" | "nice"; status: "met" | "partial" | "missing"; evidence: string | null }[];
  knockout_failed: boolean;
  years_relevant_experience: number | null;
  highlights: string[];
  red_flags: string[];
  reasoning: string;
};

export const applications = pgTable(
  "applications",
  {
    id: id(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    candidateId: uuid("candidate_id")
      .notNull()
      .references(() => candidates.id, { onDelete: "cascade" }),
    stage: stage("stage").notNull().default("applied"),
    stageChangedAt: utc("stage_changed_at").defaultNow().notNull(),
    /** The AI score. The recruiter's override, when set, is what the UI shows. */
    score: integer("score"),
    scoreOverride: integer("score_override"),
    knockoutFailed: boolean("knockout_failed"),
    screening: jsonb("screening").$type<Screening>(),
    screeningModel: text("screening_model"),
    screeningPromptVersion: text("screening_prompt_version"),
    screenedAt: utc("screened_at"),
    /** Manual order within a board column; null means sort by score. */
    boardPosition: doublePrecision("board_position"),
    rejectedReason: text("rejected_reason"),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("applications_job_candidate_idx").on(t.jobId, t.candidateId),
    index("applications_candidate_id_idx").on(t.candidateId),
    index("applications_job_stage_idx").on(t.jobId, t.stage),
    index("applications_job_score_idx").on(t.jobId, sql`coalesce(${t.scoreOverride}, ${t.score}) desc nulls last`),
    check("applications_score_range_check", sql`${t.score} between 0 and 100 and ${t.scoreOverride} between 0 and 100`),
  ],
).enableRLS();

export const interviews = pgTable(
  "interviews",
  {
    id: id(),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    date: utc("date"),
    type: interviewType("type"),
    scorecard: jsonb("scorecard").$type<{ requirement: string; rating: number; comment: string | null }[]>(),
    overallImpression: text("overall_impression"),
    notes: text("notes"),
    transcript: text("transcript"),
    voiceNotePath: text("voice_note_path"),
    salaryCurrency: currency("salary_currency").notNull().default("KES"),
    currentSalaryMinor: minor("current_salary_minor"),
    expectedSalaryMinor: minor("expected_salary_minor"),
    noticePeriod: text("notice_period"),
    availability: text("availability"),
    reasonForLeaving: text("reason_for_leaving"),
    currentLocation: text("current_location"),
    relocation: text("relocation"),
    otherProcesses: text("other_processes"),
    ...timestamps,
  },
  (t) => [index("interviews_application_id_idx").on(t.applicationId), index("interviews_date_idx").on(t.date)],
).enableRLS();

export const summaries = pgTable(
  "summaries",
  {
    id: id(),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    status: draftStatus("status").notNull().default("draft"),
    approvedAt: utc("approved_at"),
    model: text("model"),
    promptVersion: text("prompt_version"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("summaries_application_id_idx").on(t.applicationId),
    index("summaries_status_idx").on(t.status),
    check("summaries_approval_check", sql`(${t.status} = 'approved') = (${t.approvedAt} is not null)`),
  ],
).enableRLS();

import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgEnum, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core";
import { id, timestamps, utc } from "./common.ts";

/** Where the candidate came from. */
export const candidateSource = pgEnum("candidate_source", [
  "apply_page",
  "email",
  "whatsapp",
  "linkedin",
  "referral",
  "talent_pool",
  "other",
]);

/** How consent to process their data was obtained (Kenya Data Protection Act 2019). */
export const consentMethod = pgEnum("consent_method", [
  "apply_form",
  "email_reply",
  "whatsapp_message",
  "verbal",
  "other",
]);

export const candidates = pgTable(
  "candidates",
  {
    id: id(),
    fullName: text("full_name").notNull(),
    /** Stored lower-case so duplicate detection is exact. */
    email: text("email"),
    /** E.164, e.g. +254712345678. */
    phone: text("phone"),
    location: text("location"),
    linkedinUrl: text("linkedin_url"),
    currentTitle: text("current_title"),
    currentEmployer: text("current_employer"),
    yearsExperience: integer("years_experience"),
    /** Path in the private storage bucket. Served only through short-lived signed URLs. */
    cvFilePath: text("cv_file_path"),
    cvText: text("cv_text"),
    tags: jsonb("tags").$type<{ label: string; color?: string }[]>().notNull().default([]),
    source: candidateSource("source").notNull().default("other"),
    consentAt: utc("consent_at"),
    consentMethod: consentMethod("consent_method"),
    /** Free text for manual uploads: who gave consent, when and how. */
    consentNote: text("consent_note"),
    lastContactedAt: utc("last_contacted_at"),
    ...timestamps,
  },
  (t) => [
    // Duplicate detection by email and phone.
    uniqueIndex("candidates_email_idx").on(t.email).where(sql`${t.email} is not null`),
    uniqueIndex("candidates_phone_idx").on(t.phone).where(sql`${t.phone} is not null`),
    index("candidates_full_name_idx").on(t.fullName),
    index("candidates_location_idx").on(t.location),
    index("candidates_current_title_idx").on(t.currentTitle),
    // Retention: find candidates not contacted in 24 months.
    index("candidates_last_contacted_at_idx").on(t.lastContactedAt),
    index("candidates_tags_idx").using("gin", t.tags),
    check("candidates_email_lowercase_check", sql`${t.email} = lower(${t.email})`),
    check("candidates_phone_e164_check", sql`${t.phone} ~ '^\\+[1-9][0-9]{6,14}$'`),
    check("candidates_consent_check", sql`${t.consentAt} is null or ${t.consentMethod} is not null`),
  ],
).enableRLS();

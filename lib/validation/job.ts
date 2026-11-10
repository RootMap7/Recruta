import { z } from "zod";
import { CURRENCIES, moneyInputValue, parseMoneyInput } from "../money.ts";

// Shared by the job form and its server action. Lists are typed one item per line.

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .transform((v) => v || null);

const lines = (label: string) =>
  z
    .string()
    .transform((v) =>
      v
        .split("\n")
        .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
        .filter(Boolean),
    )
    .refine((items) => items.length <= 30, `Keep ${label} to 30 lines or fewer`)
    .refine((items) => items.every((i) => i.length <= 300), `Keep each line of ${label} under 300 characters`);

const money = (message: string) =>
  z
    .string()
    .refine((v) => !v.trim() || parseMoneyInput(v) !== null, message)
    .transform((v) => (v.trim() ? parseMoneyInput(v) : null));

export const WORK_MODES = ["onsite", "hybrid", "remote"] as const;
export const JOB_STATUSES = ["draft", "open", "on_hold", "filled", "closed"] as const;
export const SALARY_PERIODS = ["monthly", "annual"] as const;

export const jobSchema = z
  .object({
    clientId: z.uuid("Choose the client this job is for"),
    title: z.string().trim().min(1, "Enter the job title").max(160, "Keep the title under 160 characters"),
    location: optionalText(120),
    workMode: z.enum(WORK_MODES).or(z.literal("")).transform((v) => v || null),
    employmentType: optionalText(120),
    salaryMin: money("Enter the lowest salary as an amount, like 350,000"),
    salaryMax: money("Enter the highest salary as an amount, like 450,000"),
    salaryCurrency: z.enum(CURRENCIES),
    salaryPeriod: z.enum(SALARY_PERIODS),
    mustHaves: lines("must-haves"),
    niceToHaves: lines("nice-to-haves"),
    minYears: z
      .string()
      .trim()
      .refine((v) => !v || (/^\d{1,2}$/.test(v) && Number(v) <= 50), "Enter years as a whole number up to 50")
      .transform((v) => (v ? Number(v) : null)),
    qualifications: lines("qualifications"),
    responsibilities: lines("responsibilities"),
    benefits: lines("benefits"),
    startDate: optionalText(120),
    deadline: z
      .string()
      .trim()
      .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Pick a deadline date")
      .transform((v) => v || null),
    confidential: z.boolean(),
    status: z.enum(JOB_STATUSES),
    questionsForClient: lines("questions for the client"),
    /** The client's original description, kept with the job for reference. */
    rawBriefText: z
      .string()
      .max(60_000, "Keep the job description under 60,000 characters")
      .transform((v) => v.trim() || null),
    /** Set when the form was filled from a Recruta draft: saving it is the recruiter's approval. */
    aiDraft: z.object({ model: z.string().max(100), promptVersion: z.string().max(100) }).nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.salaryMin != null && v.salaryMax != null && v.salaryMin > v.salaryMax) {
      ctx.addIssue({ code: "custom", path: ["salaryMax"], message: "Make the highest salary at least the lowest" });
    }
  })
  .transform(({ salaryMin, salaryMax, ...rest }) => ({ ...rest, salaryMinMinor: salaryMin, salaryMaxMinor: salaryMax }));

export type JobFormValues = z.input<typeof jobSchema>;
export type JobInput = z.output<typeof jobSchema>;

export { emptyJob } from "./job-defaults.ts";

/** A saved job, as the strings the form edits. */
export function jobToFormValues(job: {
  clientId: string;
  title: string;
  location: string | null;
  workMode: (typeof WORK_MODES)[number] | null;
  employmentType: string | null;
  salaryMinMinor: number | null;
  salaryMaxMinor: number | null;
  salaryCurrency: (typeof CURRENCIES)[number];
  salaryPeriod: (typeof SALARY_PERIODS)[number];
  mustHaves: string[];
  niceToHaves: string[];
  minYears: number | null;
  qualifications: string[];
  responsibilities: string[];
  benefits: string[];
  startDate: string | null;
  deadline: string | null;
  confidential: boolean;
  status: (typeof JOB_STATUSES)[number];
  questionsForClient: string[];
  rawBriefText: string | null;
}): JobFormValues {
  return {
    clientId: job.clientId,
    title: job.title,
    location: job.location ?? "",
    workMode: job.workMode ?? "",
    employmentType: job.employmentType ?? "",
    salaryMin: moneyInputValue(job.salaryMinMinor),
    salaryMax: moneyInputValue(job.salaryMaxMinor),
    salaryCurrency: job.salaryCurrency,
    salaryPeriod: job.salaryPeriod,
    mustHaves: job.mustHaves.join("\n"),
    niceToHaves: job.niceToHaves.join("\n"),
    minYears: job.minYears == null ? "" : String(job.minYears),
    qualifications: job.qualifications.join("\n"),
    responsibilities: job.responsibilities.join("\n"),
    benefits: job.benefits.join("\n"),
    startDate: job.startDate ?? "",
    deadline: job.deadline ?? "",
    confidential: job.confidential,
    status: job.status,
    questionsForClient: job.questionsForClient.join("\n"),
    rawBriefText: job.rawBriefText ?? "",
    aiDraft: null,
  };
}

/** "finance-manager-k3x9qa": readable, and unguessable enough that links can't be enumerated. */
export function makeApplySlug(title: string, random: () => string = () => crypto.randomUUID().slice(0, 6)): string {
  const base = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
  return `${base || "job"}-${random()}`;
}

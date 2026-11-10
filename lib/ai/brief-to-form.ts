import { moneyInputValue } from "../money.ts";
import { emptyJob } from "../validation/job-defaults.ts";
import type { JobFormValues } from "../validation/job.ts";
import type { Brief } from "./schemas.ts";

const lines = (items: string[]) => items.map((i) => i.trim()).filter(Boolean).join("\n");

function salary(n: number | null): string {
  if (n == null || !Number.isFinite(n) || n <= 0) return "";
  return moneyInputValue(Math.round(n * 100));
}

/**
 * Claude's draft brief as job form values. Anything Recruta can't store as given (another
 * currency, a malformed date) becomes a question for the client instead of a guess.
 */
export function briefToFormValues(brief: Brief, clientId: string): JobFormValues {
  const questions = [...brief.questions_for_client];
  const currency = brief.currency?.trim().toUpperCase() ?? null;
  const knownCurrency = currency === "KES" || currency === "USD";
  if (currency && !knownCurrency && (brief.salary_min != null || brief.salary_max != null)) {
    questions.push(`The salary is given in ${currency}. Confirm it in KES or USD.`);
  }
  const deadline = brief.deadline && /^\d{4}-\d{2}-\d{2}$/.test(brief.deadline) ? brief.deadline : "";

  return {
    ...emptyJob(clientId),
    title: brief.title.trim(),
    location: brief.location?.trim() ?? "",
    workMode: brief.work_mode ?? "",
    employmentType: brief.employment_type?.trim() ?? "",
    salaryMin: knownCurrency || !currency ? salary(brief.salary_min) : "",
    salaryMax: knownCurrency || !currency ? salary(brief.salary_max) : "",
    salaryCurrency: currency === "USD" ? "USD" : "KES",
    salaryPeriod: brief.salary_period ?? "monthly",
    mustHaves: lines(brief.must_haves),
    niceToHaves: lines(brief.nice_to_haves),
    minYears: brief.min_years != null && brief.min_years >= 0 && brief.min_years <= 50 ? String(Math.round(brief.min_years)) : "",
    qualifications: lines(brief.qualifications),
    responsibilities: lines(brief.responsibilities),
    benefits: lines(brief.benefits),
    startDate: brief.start_date?.trim() ?? "",
    deadline,
    questionsForClient: lines(questions),
  };
}

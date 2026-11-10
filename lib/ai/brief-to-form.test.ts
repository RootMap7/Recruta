import { describe, expect, it } from "vitest";
import { jobSchema } from "../validation/job";
import { briefToFormValues } from "./brief-to-form";
import type { Brief } from "./schemas";

const CLIENT = "00000000-0000-4000-8000-000000000001";

const brief: Brief = {
  title: "Finance Manager",
  location: "Nairobi",
  work_mode: "hybrid",
  employment_type: "Full-time, permanent",
  salary_min: 350000,
  salary_max: 450000,
  currency: "KES",
  salary_period: "monthly",
  must_haves: ["CPA-K", " 5+ years in finance "],
  nice_to_haves: [],
  min_years: 5,
  qualifications: ["CPA-K"],
  responsibilities: ["Lead month-end close"],
  benefits: ["Medical cover"],
  start_date: "Immediately",
  deadline: "2026-12-04",
  questions_for_client: ["Who does this role report to?"],
};

describe("briefToFormValues", () => {
  it("fills the job form, and the result validates as a job", () => {
    const values = briefToFormValues(brief, CLIENT);
    expect(values).toMatchObject({
      clientId: CLIENT,
      title: "Finance Manager",
      salaryMin: "350,000",
      salaryMax: "450,000",
      mustHaves: "CPA-K\n5+ years in finance",
      minYears: "5",
      deadline: "2026-12-04",
      questionsForClient: "Who does this role report to?",
    });
    expect(jobSchema.parse(values)).toMatchObject({ salaryMinMinor: 35_000_000, mustHaves: ["CPA-K", "5+ years in finance"] });
  });

  it("leaves unknown values empty instead of guessing", () => {
    const values = briefToFormValues(
      { ...brief, salary_min: null, salary_max: null, currency: null, work_mode: null, min_years: null, deadline: "end of month" },
      CLIENT,
    );
    expect(values).toMatchObject({ salaryMin: "", salaryMax: "", workMode: "", minYears: "", deadline: "" });
  });

  it("turns an unsupported currency into a question rather than a wrong amount", () => {
    const values = briefToFormValues({ ...brief, currency: "EUR", salary_min: 4000, salary_max: 5000 }, CLIENT);
    expect(values.salaryMin).toBe("");
    expect(values.questionsForClient).toContain("The salary is given in EUR. Confirm it in KES or USD.");
  });

  it("keeps USD", () => {
    expect(briefToFormValues({ ...brief, currency: "usd", salary_min: 3200, salary_max: 3200 }, CLIENT)).toMatchObject({
      salaryCurrency: "USD",
      salaryMin: "3,200",
    });
  });
});

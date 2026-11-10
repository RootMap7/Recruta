import { describe, expect, it } from "vitest";
import { emptyJob, jobSchema, jobToFormValues, makeApplySlug, type JobFormValues } from "./job";

const CLIENT = "00000000-0000-4000-8000-000000000001";

const valid: JobFormValues = {
  ...emptyJob(CLIENT),
  title: " Finance Manager ",
  location: "Nairobi",
  workMode: "hybrid",
  salaryMin: "350,000",
  salaryMax: "450,000",
  mustHaves: "- CPA-K\n• 5+ years in finance\n\n  IFRS reporting  ",
  minYears: "5",
  deadline: "2026-12-04",
};

describe("jobSchema", () => {
  it("turns form strings into the job record", () => {
    const out = jobSchema.parse(valid);
    expect(out).toMatchObject({
      clientId: CLIENT,
      title: "Finance Manager",
      workMode: "hybrid",
      salaryMinMinor: 35_000_000,
      salaryMaxMinor: 45_000_000,
      salaryCurrency: "KES",
      salaryPeriod: "monthly",
      mustHaves: ["CPA-K", "5+ years in finance", "IFRS reporting"],
      niceToHaves: [],
      minYears: 5,
      deadline: "2026-12-04",
      employmentType: null,
      status: "open",
    });
    expect(out).not.toHaveProperty("salaryMin");
  });

  it("leaves unknown salary and work mode empty rather than guessing", () => {
    const out = jobSchema.parse({ ...valid, salaryMin: "", salaryMax: "", workMode: "" });
    expect(out).toMatchObject({ salaryMinMinor: null, salaryMaxMinor: null, workMode: null });
  });

  it("says what to fix", () => {
    const result = jobSchema.safeParse({ ...valid, clientId: "", title: "", salaryMax: "lots", minYears: "five" });
    const messages = Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join("."), i.message]));
    expect(messages).toMatchObject({
      clientId: "Choose the client this job is for",
      title: "Enter the job title",
      salaryMax: "Enter the highest salary as an amount, like 450,000",
      minYears: "Enter years as a whole number up to 50",
    });
  });

  it("checks the salary range runs low to high", () => {
    const result = jobSchema.safeParse({ ...valid, salaryMin: "500,000", salaryMax: "400,000" });
    expect(result.error?.issues[0]).toMatchObject({ path: ["salaryMax"], message: "Make the highest salary at least the lowest" });
  });

  it("round-trips a saved job through the form", () => {
    const saved = jobSchema.parse(valid);
    expect(jobSchema.parse(jobToFormValues(saved))).toEqual(saved);
  });
});

describe("makeApplySlug", () => {
  it("makes a readable slug with a random suffix", () => {
    expect(makeApplySlug("Finance Manager, Nairobi", () => "abc123")).toBe("finance-manager-nairobi-abc123");
    expect(makeApplySlug("Café Supervisor (Night shift)", () => "x")).toBe("cafe-supervisor-night-shift-x");
    expect(makeApplySlug("!!!", () => "x")).toBe("job-x");
  });

  it("is different each time", () => {
    expect(makeApplySlug("Finance Manager")).not.toBe(makeApplySlug("Finance Manager"));
  });
});

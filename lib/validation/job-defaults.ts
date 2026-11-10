// Kept apart from the Zod schema so the form can load without pulling Zod into the first page load.
import type { JobFormValues } from "./job.ts";

export function emptyJob(clientId = ""): JobFormValues {
  return {
    clientId,
    title: "",
    location: "",
    workMode: "",
    employmentType: "",
    salaryMin: "",
    salaryMax: "",
    salaryCurrency: "KES",
    salaryPeriod: "monthly",
    mustHaves: "",
    niceToHaves: "",
    minYears: "",
    qualifications: "",
    responsibilities: "",
    benefits: "",
    startDate: "",
    deadline: "",
    confidential: false,
    status: "open",
    questionsForClient: "",
    rawBriefText: "",
    aiDraft: null,
  };
}

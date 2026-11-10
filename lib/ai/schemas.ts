import { z } from "zod";

// Output schemas for the AI functions. They constrain what Claude returns (structured outputs)
// and validate it again on arrival; the TypeScript types come from here too.

/** extract_brief (spec 5.1), plus salary_period and deadline, which the job record needs. */
export const BriefSchema = z.object({
  title: z.string(),
  location: z.string().nullable(),
  work_mode: z.enum(["onsite", "hybrid", "remote"]).nullable(),
  employment_type: z.string().nullable(),
  salary_min: z.number().nullable(),
  salary_max: z.number().nullable(),
  currency: z.string().nullable(),
  salary_period: z.enum(["monthly", "annual"]).nullable(),
  must_haves: z.array(z.string()),
  nice_to_haves: z.array(z.string()),
  min_years: z.number().nullable(),
  qualifications: z.array(z.string()),
  responsibilities: z.array(z.string()),
  benefits: z.array(z.string()),
  start_date: z.string().nullable(),
  deadline: z.string().nullable(),
  questions_for_client: z.array(z.string()),
});

export type Brief = z.infer<typeof BriefSchema>;

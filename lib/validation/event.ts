import { z } from "zod";
import { atTime, isDayKey } from "../calendar.ts";

export const EVENT_KINDS = {
  interview: "Interview",
  client_call: "Client call",
  follow_up: "Follow-up",
  other: "Something else",
} as const;

export const INTERVIEW_TYPES = { video: "Video", phone: "Phone", in_person: "In person" } as const;

/** A schedule entry. Interviews belong to a candidate's application; everything else is a reminder. */
export const eventSchema = z
  .object({
    kind: z.enum(["interview", "client_call", "follow_up", "other"]),
    title: z.string().trim().max(160, "Keep the title under 160 characters"),
    date: z.string().refine(isDayKey, "Pick a date"),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pick a time, like 14:00"),
    applicationId: z.string(),
    interviewType: z.enum(["video", "phone", "in_person"]),
    notes: z.string().trim().max(2000, "Keep notes under 2,000 characters"),
  })
  .superRefine((v, ctx) => {
    if (v.kind === "interview" && !z.uuid().safeParse(v.applicationId).success) {
      ctx.addIssue({ code: "custom", path: ["applicationId"], message: "Choose the candidate to interview" });
    }
    if (v.kind !== "interview" && !v.title) {
      ctx.addIssue({ code: "custom", path: ["title"], message: "Say what this is, e.g. Call Amina about the shortlist" });
    }
  })
  .transform((v) => ({ ...v, at: atTime(v.date, v.time), notes: v.notes || null }));

export type EventFormValues = z.input<typeof eventSchema>;
export type EventInput = z.output<typeof eventSchema>;

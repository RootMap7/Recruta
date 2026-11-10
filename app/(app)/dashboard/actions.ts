"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/user";
import { dayKey } from "@/lib/calendar";
import { db } from "@/lib/db";
import { activityLog, applications, interviews, reminders } from "@/lib/db/schema";
import { issuesToFieldErrors } from "@/lib/forms/zod-resolver";
import type { ActionResult } from "@/lib/result";
import { eventSchema } from "@/lib/validation/event";
import { searchInterviewCandidates, type InterviewCandidate } from "@/lib/db/queries/schedule";

function refresh() {
  updateTag("schedule");
  updateTag("dashboard");
}

/** Add an interview (for a candidate on a job) or a reminder to the schedule. Returns the day to show. */
export async function createEvent(input: unknown): Promise<ActionResult<{ day: string }>> {
  await requireUser();
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: issuesToFieldErrors(parsed.error.issues) };
  const e = parsed.data;

  try {
    if (e.kind === "interview") {
      const [app] = await db.select({ id: applications.id }).from(applications).where(eq(applications.id, e.applicationId)).limit(1);
      if (!app) return { ok: false, error: "That candidate is no longer on the job.", fieldErrors: { applicationId: "Choose the candidate again" } };
      await db.transaction(async (tx) => {
        const [row] = await tx.insert(interviews).values({ applicationId: app.id, date: e.at, type: e.interviewType, notes: e.notes }).returning({ id: interviews.id });
        await tx.insert(activityLog).values({ entityType: "interview", entityId: row.id, action: "interview.scheduled", details: { applicationId: app.id } });
      });
      updateTag("applications");
    } else {
      await db.insert(reminders).values({ dueAt: e.at, title: e.title, kind: e.kind, notes: e.notes });
    }
  } catch {
    return { ok: false, error: "The event wasn't saved. Check your connection and try again." };
  }
  refresh();
  return { ok: true, data: { day: dayKey(e.at) } };
}

export async function setReminderDone(id: string, done: boolean): Promise<ActionResult> {
  await requireUser();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Reload the page and try again." };
  try {
    await db.update(reminders).set({ done }).where(eq(reminders.id, id));
  } catch {
    return { ok: false, error: "That wasn't saved. Try again." };
  }
  refresh();
  return { ok: true, data: null };
}

/** Candidates to interview, for the searchable picker. */
export async function findInterviewCandidates(query: string): Promise<InterviewCandidate[]> {
  return searchInterviewCandidates(typeof query === "string" ? query : "");
}

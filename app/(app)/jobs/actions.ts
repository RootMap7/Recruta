"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { activityLog, clients, jobs } from "@/lib/db/schema";
import { issuesToFieldErrors } from "@/lib/forms/zod-resolver";
import type { ActionResult } from "@/lib/result";
import { jobSchema, makeApplySlug } from "@/lib/validation/job";

const uuid = z.uuid();
const NOT_FOUND = "This job no longer exists. Go back to Jobs and try again.";

/** Create a job, or update one when jobId is given. */
export async function saveJob(input: unknown, jobId?: string): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  if (jobId !== undefined && !uuid.safeParse(jobId).success) return { ok: false, error: NOT_FOUND };

  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: issuesToFieldErrors(parsed.error.issues) };
  }
  const { aiDraft, ...fields } = parsed.data;
  // Saving a Recruta draft is the recruiter's approval of it; record which model and prompt wrote it.
  const provenance = aiDraft
    ? { briefModel: aiDraft.model, briefPromptVersion: aiDraft.promptVersion, briefApprovedAt: new Date() }
    : {};

  const [client] = await db.select({ id: clients.id }).from(clients).where(eq(clients.id, fields.clientId)).limit(1);
  if (!client) {
    return { ok: false, error: "That client no longer exists.", fieldErrors: { clientId: "Choose a client from the list" } };
  }

  try {
    const id = await db.transaction(async (tx) => {
      let id = jobId;
      if (id) {
        const updated = await tx.update(jobs).set({ ...fields, ...provenance }).where(eq(jobs.id, id)).returning({ id: jobs.id });
        if (updated.length === 0) return null;
      } else {
        [{ id }] = await tx
          .insert(jobs)
          .values({ ...fields, ...provenance, applySlug: makeApplySlug(fields.title) })
          .returning({ id: jobs.id });
      }
      await tx.insert(activityLog).values({
        entityType: "job",
        entityId: id,
        action: jobId ? "job.updated" : "job.created",
        details: { status: fields.status, fromDraft: Boolean(aiDraft) },
      });
      return id;
    });
    if (!id) return { ok: false, error: NOT_FOUND };

    updateTag("jobs");
    updateTag(`job:${id}`);
    updateTag(`client:${fields.clientId}`);
    return { ok: true, data: { id } };
  } catch {
    return { ok: false, error: "The job wasn't saved. Check your connection and try again." };
  }
}

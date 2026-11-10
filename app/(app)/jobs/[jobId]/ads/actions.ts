"use server";

import { and, eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { SOCIAL_MAX } from "@/lib/ai/ad-stream";
import { requireUser } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { adsTag } from "@/lib/db/queries/ads";
import { activityLog, jobAds } from "@/lib/db/schema";
import type { ActionResult } from "@/lib/result";

const input = z.object({
  jobId: z.uuid(),
  adId: z.uuid(),
  content: z.string().trim().min(1, "Write the ad before saving it").max(10_000, "Keep the ad under 10,000 characters"),
});

type Saved = { approvedAt: Date | null };

/**
 * Save the recruiter's edits, and approve the ad when asked. An approved ad is the only kind
 * that can be copied out. The social post must fit in 600 characters to be approved.
 */
export async function saveAd(raw: { jobId: string; adId: string; content: string; approve: boolean }): Promise<ActionResult<Saved>> {
  await requireUser();
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Reload the page and try again." };
  const { jobId, adId, content } = parsed.data;

  const [ad] = await db.select({ kind: jobAds.kind, status: jobAds.status, approvedAt: jobAds.approvedAt }).from(jobAds)
    .where(and(eq(jobAds.id, adId), eq(jobAds.jobId, jobId))).limit(1);
  if (!ad) return { ok: false, error: "This ad no longer exists. Reload the page." };
  if (raw.approve && ad.kind === "social" && content.length > SOCIAL_MAX) {
    return { ok: false, error: `Shorten the social post to ${SOCIAL_MAX} characters or fewer, then approve it.` };
  }

  const approvedAt = raw.approve ? new Date() : ad.approvedAt;
  try {
    await db.transaction(async (tx) => {
      await tx.update(jobAds).set({ content, status: approvedAt ? "approved" : "draft", approvedAt }).where(eq(jobAds.id, adId));
      if (raw.approve) {
        await tx.insert(activityLog).values({ entityType: "job", entityId: jobId, action: "ad.approved", details: { kind: ad.kind } });
      }
    });
  } catch {
    return { ok: false, error: "The ad wasn't saved. Check your connection and try again." };
  }
  updateTag(adsTag(jobId));
  return { ok: true, data: { approvedAt } };
}

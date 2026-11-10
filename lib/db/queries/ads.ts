import "server-only";
import { desc, eq } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/user";
import { db } from "../index.ts";
import { jobAds } from "../schema/index.ts";

export const adsTag = (jobId: string) => `job:${jobId}:ads`;

/** Every ad version for a job, newest first. The current LinkedIn and social versions come first in their kind. */
export async function getJobAds(jobId: string) {
  await requireUser();
  if (!z.uuid().safeParse(jobId).success) return [];
  return readJobAds(jobId);
}

async function readJobAds(jobId: string) {
  "use cache";
  cacheTag(adsTag(jobId));
  return db
    .select({
      id: jobAds.id,
      kind: jobAds.kind,
      tone: jobAds.tone,
      content: jobAds.content,
      hashtags: jobAds.hashtags,
      isCurrent: jobAds.isCurrent,
      status: jobAds.status,
      approvedAt: jobAds.approvedAt,
      createdAt: jobAds.createdAt,
    })
    .from(jobAds)
    .where(eq(jobAds.jobId, jobId))
    .orderBy(desc(jobAds.createdAt));
}

export type JobAd = Awaited<ReturnType<typeof getJobAds>>[number];

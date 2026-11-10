import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/user";
import { db } from "../index.ts";
import { applications, candidates, clients, jobs } from "../schema/index.ts";

const uuid = z.uuid();

/** The job with its client's name, or null if the id doesn't match one. */
export async function getJob(jobId: string) {
  await requireUser();
  if (!uuid.safeParse(jobId).success) return null;
  return readJob(jobId);
}

async function readJob(jobId: string) {
  "use cache";
  cacheTag("jobs", `job:${jobId}`, "clients");
  const [row] = await db
    .select({ job: jobs, clientName: clients.companyName })
    .from(jobs)
    .innerJoin(clients, eq(clients.id, jobs.clientId))
    .where(eq(jobs.id, jobId))
    .limit(1);
  return row ?? null;
}

export type JobDetail = NonNullable<Awaited<ReturnType<typeof getJob>>>;

/** Everyone who applied to the job, best score first within each stage. */
export async function getJobApplicants(jobId: string) {
  await requireUser();
  if (!uuid.safeParse(jobId).success) return [];
  return readJobApplicants(jobId);
}

async function readJobApplicants(jobId: string) {
  "use cache";
  cacheTag("applications", `job:${jobId}:applications`);
  return db
    .select({
      applicationId: applications.id,
      stage: applications.stage,
      score: sql<number | null>`coalesce(${applications.scoreOverride}, ${applications.score})`,
      knockoutFailed: applications.knockoutFailed,
      candidateId: candidates.id,
      fullName: candidates.fullName,
      currentTitle: candidates.currentTitle,
      currentEmployer: candidates.currentEmployer,
      location: candidates.location,
    })
    .from(applications)
    .innerJoin(candidates, eq(candidates.id, applications.candidateId))
    .where(eq(applications.jobId, jobId))
    .orderBy(sql`coalesce(${applications.scoreOverride}, ${applications.score}) desc nulls last`, asc(candidates.fullName));
}

export type Applicant = Awaited<ReturnType<typeof getJobApplicants>>[number];

/** Clients to choose from on the job form. */
export async function listClientOptions() {
  await requireUser();
  return readClientOptions();
}

async function readClientOptions() {
  "use cache";
  cacheTag("clients");
  return db.select({ id: clients.id, name: clients.companyName }).from(clients).orderBy(asc(clients.companyName));
}

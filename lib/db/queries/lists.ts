import "server-only";
import { asc, count, desc, eq, sql } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { requireUser } from "@/lib/auth/user";
import { db } from "../index.ts";
import { applications, clients, jobs } from "../schema/index.ts";
import { foldStageCounts } from "./fold-stages.ts";

// Exported getters check the user, then call an unexported cached reader. Keep the cached
// readers private so nothing can reach the data without the check.

export async function listClients() {
  await requireUser();
  return readClients();
}

async function readClients() {
  "use cache";
  cacheTag("clients", "jobs");
  const openJobs = db
    .select({ clientId: jobs.clientId, open: count().as("open") })
    .from(jobs)
    .where(eq(jobs.status, "open"))
    .groupBy(jobs.clientId)
    .as("open_jobs");

  return db
    .select({
      id: clients.id,
      companyName: clients.companyName,
      industry: clients.industry,
      location: clients.location,
      feeType: clients.feeType,
      feePercentBps: clients.feePercentBps,
      feeFixedMinor: clients.feeFixedMinor,
      feeCurrency: clients.feeCurrency,
      openJobs: sql<number>`coalesce(${openJobs.open}, 0)`.mapWith(Number),
    })
    .from(clients)
    .leftJoin(openJobs, eq(openJobs.clientId, clients.id))
    .orderBy(asc(clients.companyName));
}

export type ClientRow = Awaited<ReturnType<typeof listClients>>[number];

export async function listJobs() {
  await requireUser();
  return readJobs();
}

/** Every job, open ones first, with its candidates counted by stage for the job cards. */
async function readJobs() {
  "use cache";
  cacheTag("jobs", "clients", "applications");
  const rows = await db
    .select({
      jobId: jobs.id,
      title: jobs.title,
      status: jobs.status,
      clientName: clients.companyName,
      confidential: jobs.confidential,
      location: jobs.location,
      workMode: jobs.workMode,
      employmentType: jobs.employmentType,
      salaryMinMinor: jobs.salaryMinMinor,
      salaryMaxMinor: jobs.salaryMaxMinor,
      salaryCurrency: jobs.salaryCurrency,
      salaryPeriod: jobs.salaryPeriod,
      deadline: jobs.deadline,
      stage: applications.stage,
      n: count(applications.id),
    })
    .from(jobs)
    .innerJoin(clients, eq(clients.id, jobs.clientId))
    .leftJoin(applications, eq(applications.jobId, jobs.id))
    .groupBy(jobs.id, clients.companyName, applications.stage)
    .orderBy(sql`${jobs.status} = 'open' desc`, desc(jobs.createdAt), asc(jobs.id));
  return foldStageCounts(rows);
}

export type JobRow = Awaited<ReturnType<typeof listJobs>>[number];

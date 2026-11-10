import "server-only";
import { and, asc, count, desc, eq, gte, inArray, isNull, lt, ne, notInArray, sql, sum } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { requireUser } from "@/lib/auth/user";
import { addDays, shiftMonth, startOfDay, weekRange } from "@/lib/calendar";
import type { Currency } from "@/lib/money";
import type { Stage } from "@/lib/stages";
import { db } from "../index.ts";
import { applications, candidates, clients, interviews, invoices, jobs, placements, reminders } from "../schema/index.ts";
import { foldStageCounts } from "./fold-stages.ts";

export const DASHBOARD_TAGS = ["dashboard", "jobs", "applications", "schedule", "invoices"];

/** Everything the dashboard's tiles, attention list and pipeline table need, as of a Nairobi day. */
export async function getDashboard(today: string) {
  await requireUser();
  const data = await readDashboard(today);
  // The cache holds the day's interviews; which is next depends on the time now.
  const now = Date.now();
  const next = data.upcomingInterviews.find((i) => i.at.getTime() >= now) ?? null;
  return { ...data, nextInterview: next };
}

async function readDashboard(today: string) {
  "use cache";
  cacheTag(...DASHBOARD_TAGS);
  const now = startOfDay(today);
  const week = weekRange(today);
  const month = today.slice(0, 7);
  const monthStart = startOfDay(`${month}-01`);
  const lastMonthStart = startOfDay(`${shiftMonth(month, -1)}-01`);
  const yearStart = startOfDay(`${today.slice(0, 4)}-01-01`);
  const closed: Stage[] = ["placed", "rejected", "withdrawn"];

  const [jobCounts, weekInterviews, nextInterview, hires, revenue, unscreened, overdueReminders, overdueInvoices, deadlines, stageRows, recent] =
    await Promise.all([
      db.select({ status: jobs.status, n: count() }).from(jobs).where(inArray(jobs.status, ["open", "on_hold"])).groupBy(jobs.status),
      db.select({ n: count() }).from(interviews).where(and(gte(interviews.date, startOfDay(week.start)), lt(interviews.date, startOfDay(week.end)))),
      db
        .select({ at: interviews.date, name: candidates.fullName })
        .from(interviews)
        .innerJoin(applications, eq(applications.id, interviews.applicationId))
        .innerJoin(candidates, eq(candidates.id, applications.candidateId))
        .where(gte(interviews.date, now))
        .orderBy(asc(interviews.date))
        .limit(10),
      db
        .select({
          // Raw SQL fragments take dates as ISO strings; the query builder converts Date objects itself.
          thisMonth: sql<number>`count(*) filter (where ${placements.createdAt} >= ${monthStart.toISOString()})`.mapWith(Number),
          lastMonth: sql<number>`count(*) filter (where ${placements.createdAt} >= ${lastMonthStart.toISOString()} and ${placements.createdAt} < ${monthStart.toISOString()})`.mapWith(Number),
          total: count(),
        })
        .from(placements),
      db
        .select({
          currency: invoices.currency,
          invoiced: sum(invoices.amountMinor).mapWith(Number),
          paid: sql<number>`coalesce(sum(${invoices.amountMinor}) filter (where ${invoices.status} = 'paid'), 0)`.mapWith(Number),
        })
        .from(invoices)
        .where(and(ne(invoices.status, "draft"), gte(invoices.issueDate, yearStart.toISOString().slice(0, 10))))
        .groupBy(invoices.currency),
      db
        .select({ n: count() })
        .from(applications)
        .innerJoin(jobs, eq(jobs.id, applications.jobId))
        .where(and(eq(jobs.status, "open"), isNull(applications.score), notInArray(applications.stage, closed))),
      db.select({ n: count() }).from(reminders).where(and(eq(reminders.done, false), lt(reminders.dueAt, now))),
      db.select({ n: count() }).from(invoices).where(and(inArray(invoices.status, ["sent", "overdue"]), lt(invoices.dueDate, today))),
      db
        .select({ n: count() })
        .from(jobs)
        .where(and(eq(jobs.status, "open"), gte(jobs.deadline, today), lt(jobs.deadline, addDays(today, 7)))),
      db
        .select({
          jobId: jobs.id,
          title: jobs.title,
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
        .where(eq(jobs.status, "open"))
        .groupBy(jobs.id, clients.companyName, applications.stage)
        .orderBy(asc(jobs.deadline), asc(jobs.title)),
      db
        .select({
          applicationId: applications.id,
          name: candidates.fullName,
          currentTitle: candidates.currentTitle,
          jobId: jobs.id,
          jobTitle: jobs.title,
          stage: applications.stage,
          score: sql<number | null>`coalesce(${applications.scoreOverride}, ${applications.score})`,
          addedAt: applications.createdAt,
        })
        .from(applications)
        .innerJoin(candidates, eq(candidates.id, applications.candidateId))
        .innerJoin(jobs, eq(jobs.id, applications.jobId))
        .orderBy(desc(applications.createdAt))
        .limit(5),
    ]);

  return {
    openRoles: jobCounts.find((j) => j.status === "open")?.n ?? 0,
    onHold: jobCounts.find((j) => j.status === "on_hold")?.n ?? 0,
    interviewsThisWeek: weekInterviews[0]?.n ?? 0,
    upcomingInterviews: nextInterview.flatMap((i) => (i.at ? [{ at: i.at, name: i.name }] : [])),
    hires: hires[0] ?? { thisMonth: 0, lastMonth: 0, total: 0 },
    revenue: revenue.map((r) => ({ currency: r.currency as Currency, invoicedMinor: r.invoiced ?? 0, paidMinor: r.paid ?? 0 })),
    attention: {
      unscreened: unscreened[0]?.n ?? 0,
      overdueReminders: overdueReminders[0]?.n ?? 0,
      overdueInvoices: overdueInvoices[0]?.n ?? 0,
      deadlinesThisWeek: deadlines[0]?.n ?? 0,
    },
    pipeline: foldStageCounts(stageRows),
    recent,
  };
}

export type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

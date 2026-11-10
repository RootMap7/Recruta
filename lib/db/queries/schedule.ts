import "server-only";
import { and, asc, eq, gte, ilike, lt, notInArray, or } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { requireUser } from "@/lib/auth/user";
import { dayKey, shiftMonth, startOfDay } from "@/lib/calendar";
import { db } from "../index.ts";
import { applications, candidates, interviews, jobs, reminders } from "../schema/index.ts";

export type ScheduleItem = {
  id: string;
  kind: "interview" | "client_call" | "follow_up" | "deadline" | "other" | "job_deadline";
  day: string;
  /** Null for all-day items such as an application deadline. */
  at: Date | null;
  title: string;
  detail: string | null;
  href: string | null;
  /** Set for reminders, which can be ticked off. */
  reminder: { done: boolean } | null;
  /** The candidate, for interviews. */
  person: string | null;
};

const INTERVIEW_TYPE = { phone: "Phone", video: "Video", in_person: "In person" } as const;

/** Interviews, reminders and open jobs' application deadlines in a month, in time order. */
export async function getSchedule(month: string) {
  await requireUser();
  return readSchedule(month);
}

async function readSchedule(month: string): Promise<ScheduleItem[]> {
  "use cache";
  cacheTag("schedule", "jobs", "applications");
  const from = startOfDay(`${month}-01`);
  const to = startOfDay(`${shiftMonth(month, 1)}-01`);

  const [interviewRows, reminderRows, deadlineRows] = await Promise.all([
    db
      .select({ id: interviews.id, at: interviews.date, type: interviews.type, name: candidates.fullName, jobId: jobs.id, jobTitle: jobs.title })
      .from(interviews)
      .innerJoin(applications, eq(applications.id, interviews.applicationId))
      .innerJoin(candidates, eq(candidates.id, applications.candidateId))
      .innerJoin(jobs, eq(jobs.id, applications.jobId))
      .where(and(gte(interviews.date, from), lt(interviews.date, to)))
      .orderBy(asc(interviews.date)),
    db
      .select({ id: reminders.id, at: reminders.dueAt, title: reminders.title, kind: reminders.kind, notes: reminders.notes, done: reminders.done })
      .from(reminders)
      .where(and(gte(reminders.dueAt, from), lt(reminders.dueAt, to)))
      .orderBy(asc(reminders.dueAt)),
    db
      .select({ id: jobs.id, title: jobs.title, deadline: jobs.deadline })
      .from(jobs)
      .where(and(notInArray(jobs.status, ["filled", "closed"]), gte(jobs.deadline, `${month}-01`), lt(jobs.deadline, `${shiftMonth(month, 1)}-01`))),
  ]);

  const items: ScheduleItem[] = [
    ...interviewRows.flatMap((r) =>
      r.at
        ? [{
            id: r.id,
            kind: "interview" as const,
            day: dayKey(r.at),
            at: r.at,
            title: `Interview: ${r.name}`,
            detail: [r.type && INTERVIEW_TYPE[r.type], r.jobTitle].filter(Boolean).join(" · "),
            href: `/jobs/${r.jobId}/pipeline`,
            reminder: null,
            person: r.name,
          }]
        : [],
    ),
    ...reminderRows.map((r) => ({
      id: r.id,
      kind: r.kind,
      day: dayKey(r.at),
      at: r.at,
      title: r.title,
      detail: r.notes,
      href: null,
      reminder: { done: r.done },
      person: null,
    })),
    ...deadlineRows.map((r) => ({
      id: `deadline-${r.id}`,
      kind: "job_deadline" as const,
      day: r.deadline!,
      at: null,
      title: `Applications close: ${r.title}`,
      detail: null,
      href: `/jobs/${r.id}/pipeline`,
      reminder: null,
      person: null,
    })),
  ];
  // All-day items first in a day, then by time.
  return items.sort((a, b) => a.day.localeCompare(b.day) || (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0));
}

export type InterviewCandidate = { applicationId: string; name: string; jobTitle: string };

/**
 * Candidates on open jobs to schedule an interview with, matched by name or job title.
 * Not cached: it runs as the recruiter types, and returns at most 20.
 */
export async function searchInterviewCandidates(query: string): Promise<InterviewCandidate[]> {
  await requireUser();
  const q = query.trim().slice(0, 80);
  // Escape LIKE wildcards so "50%" or "a_b" match literally.
  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  return db
    .select({ applicationId: applications.id, name: candidates.fullName, jobTitle: jobs.title })
    .from(applications)
    .innerJoin(candidates, eq(candidates.id, applications.candidateId))
    .innerJoin(jobs, eq(jobs.id, applications.jobId))
    .where(
      and(
        notInArray(jobs.status, ["filled", "closed"]),
        notInArray(applications.stage, ["placed", "rejected", "withdrawn"]),
        q ? or(ilike(candidates.fullName, pattern), ilike(jobs.title, pattern)) : undefined,
      ),
    )
    .orderBy(asc(candidates.fullName), asc(jobs.title))
    .limit(20);
}

import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gte, lt, notInArray } from "drizzle-orm";
import { addDays, dayKey } from "@/lib/calendar";
import { db } from "@/lib/db";
import { applications, candidates, clients, interviews, jobs, reminders } from "@/lib/db/schema";
import { buildCalendar, type IcsEvent } from "@/lib/ics";

/** 32 random bytes: the link can't be guessed. */
export const newFeedToken = () => randomBytes(32).toString("base64url");
export const hashFeedToken = (token: string) => createHash("sha256").update(token).digest("hex");

const INTERVIEW_TYPE = { phone: "Phone", video: "Video", in_person: "In person" } as const;
const REMINDER_KIND = { client_call: "Client call", follow_up: "Follow-up", deadline: "Deadline", other: "Reminder" } as const;

/**
 * The schedule as an iCalendar file: interviews, open reminders and open jobs' application
 * deadlines, from 30 days ago to a year ahead. Candidate names only when the recruiter allows.
 */
export async function buildScheduleFeed(origin: string, includeNames: boolean): Promise<string> {
  const today = dayKey(new Date());
  const from = new Date(`${addDays(today, -30)}T00:00:00+03:00`);
  const to = new Date(`${addDays(today, 366)}T00:00:00+03:00`);

  const [interviewRows, reminderRows, deadlineRows] = await Promise.all([
    db
      .select({
        id: interviews.id,
        at: interviews.date,
        type: interviews.type,
        notes: interviews.notes,
        updatedAt: interviews.updatedAt,
        name: candidates.fullName,
        jobId: jobs.id,
        jobTitle: jobs.title,
        clientName: clients.companyName,
        confidential: jobs.confidential,
      })
      .from(interviews)
      .innerJoin(applications, eq(applications.id, interviews.applicationId))
      .innerJoin(candidates, eq(candidates.id, applications.candidateId))
      .innerJoin(jobs, eq(jobs.id, applications.jobId))
      .innerJoin(clients, eq(clients.id, jobs.clientId))
      .where(and(gte(interviews.date, from), lt(interviews.date, to))),
    db
      .select({ id: reminders.id, at: reminders.dueAt, title: reminders.title, kind: reminders.kind, notes: reminders.notes, updatedAt: reminders.updatedAt })
      .from(reminders)
      .where(and(eq(reminders.done, false), gte(reminders.dueAt, from), lt(reminders.dueAt, to))),
    db
      .select({ id: jobs.id, title: jobs.title, deadline: jobs.deadline, updatedAt: jobs.updatedAt })
      .from(jobs)
      .where(and(notInArray(jobs.status, ["filled", "closed"]), gte(jobs.deadline, addDays(today, -30)), lt(jobs.deadline, addDays(today, 366)))),
  ]);

  const hour = 60 * 60 * 1000;
  const events: IcsEvent[] = [
    ...interviewRows.flatMap((r): IcsEvent[] => {
      if (!r.at) return [];
      const how = r.type ? `${INTERVIEW_TYPE[r.type]} interview` : "Interview";
      return [
        {
          uid: `interview-${r.id}@recruta`,
          title: includeNames ? `Interview: ${r.name}` : `Interview · ${r.jobTitle}`,
          description: [
            `${how} for ${r.jobTitle}${r.confidential ? "" : ` (${r.clientName})`}`,
            includeNames && r.notes ? r.notes : null,
            `Open in Recruta: ${origin}/jobs/${r.jobId}/pipeline`,
          ]
            .filter(Boolean)
            .join("\n\n"),
          url: `${origin}/jobs/${r.jobId}/pipeline`,
          when: { start: r.at, end: new Date(r.at.getTime() + hour) },
          updatedAt: r.updatedAt,
        },
      ];
    }),
    ...reminderRows.map((r): IcsEvent => ({
      uid: `reminder-${r.id}@recruta`,
      title: r.title,
      description: [REMINDER_KIND[r.kind], r.notes].filter(Boolean).join("\n\n"),
      url: `${origin}/dashboard?month=${dayKey(r.at).slice(0, 7)}&day=${dayKey(r.at)}`,
      when: { start: r.at, end: new Date(r.at.getTime() + hour / 2) },
      updatedAt: r.updatedAt,
    })),
    ...deadlineRows.map((r): IcsEvent => ({
      uid: `deadline-${r.id}@recruta`,
      title: `Applications close: ${r.title}`,
      url: `${origin}/jobs/${r.id}/pipeline`,
      when: { day: r.deadline! },
      updatedAt: r.updatedAt,
    })),
  ];
  return buildCalendar("Recruta", events);
}

// Loads fictional test data: 1 client, 1 contact, 1 job and 5 candidates who applied to it.
// Safe to run more than once: rows have fixed ids and existing ones are left alone.
// Run with: npm run db:seed
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../lib/db/schema/index.ts";
import { candidates, client, contact, job } from "./seed-data.ts";
import { and, eq, inArray } from "drizzle-orm";

const url = process.env.DIRECT_URL;
if (!url) throw new Error("DIRECT_URL is missing from .env.local.");

const sql = postgres(url, { max: 1 });
const db = drizzle(sql, { schema });

try {
  await db.transaction(async (tx) => {
    await tx.insert(schema.clients).values(client).onConflictDoNothing();
    await tx.insert(schema.clientContacts).values(contact).onConflictDoNothing();
    await tx.insert(schema.jobs).values(job).onConflictDoNothing();

    const consentAt = new Date();
    await tx
      .insert(schema.candidates)
      .values(
        candidates.map((c) => ({
          ...c,
          consentAt,
          consentMethod: "other" as const,
          consentNote: "Fictional seed candidate, not a real person.",
        })),
      )
      .onConflictDoNothing();

    await tx
      .insert(schema.applications)
      .values(candidates.map((c) => ({ jobId: job.id, candidateId: c.id })))
      .onConflictDoNothing();

    // A few schedule items around today, so the dashboard has something to show.
    // Fixed ids keep re-runs from adding duplicates.
    const at = (days: number, hour: number) => {
      const nairobiToday = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());
      const d = new Date(`${nairobiToday}T${String(hour).padStart(2, "0")}:00:00+03:00`);
      d.setUTCDate(d.getUTCDate() + days);
      return d;
    };
    const interviewees = [candidates[0].id, candidates[2].id];
    const apps = await tx
      .select({ id: schema.applications.id, candidateId: schema.applications.candidateId })
      .from(schema.applications)
      .where(and(eq(schema.applications.jobId, job.id), inArray(schema.applications.candidateId, interviewees)));
    await tx.update(schema.applications).set({ stage: "interview" }).where(inArray(schema.applications.id, apps.map((a) => a.id)));
    const appFor = (candidateId: string) => apps.find((a) => a.candidateId === candidateId)!.id;
    await tx
      .insert(schema.interviews)
      .values([
        { id: "00000000-0000-4000-8000-000000000201", applicationId: appFor(interviewees[0]), date: at(1, 10), type: "video" as const, notes: "Fictional seed interview." },
        { id: "00000000-0000-4000-8000-000000000202", applicationId: appFor(interviewees[1]), date: at(2, 14), type: "phone" as const, notes: "Fictional seed interview." },
      ])
      .onConflictDoNothing();
    await tx
      .insert(schema.reminders)
      .values([
        { id: "00000000-0000-4000-8000-000000000301", dueAt: at(0, 16), title: "Call Amina about the Finance Manager shortlist", kind: "client_call" as const },
        { id: "00000000-0000-4000-8000-000000000302", dueAt: at(3, 9), title: "Follow up with Otieno on CPA-K results", kind: "follow_up" as const },
      ])
      .onConflictDoNothing();
  });

  const [counts] = await sql`
    select
      (select count(*) from clients)::int as clients,
      (select count(*) from jobs)::int as jobs,
      (select count(*) from candidates)::int as candidates,
      (select count(*) from applications)::int as applications`;
  console.log("Seeded. Totals now:", counts);
} finally {
  await sql.end();
}

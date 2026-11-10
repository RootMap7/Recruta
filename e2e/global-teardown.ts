import { existsSync } from "node:fs";
import postgres from "postgres";
import { deleteTestCandidates } from "./db.ts";

/**
 * After every run, remove anything a test left behind: clients named "E2E …", their jobs, and
 * candidates found only on those jobs (with their CV files). A test that times out never reaches
 * its own clean-up, so this is the safety net. Nothing else runs at this point.
 */
export default async function globalTeardown() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DIRECT_URL;
  if (!url) return;
  const sql = postgres(url, { max: 1 });
  try {
    await sql`delete from reminders where title like 'E2E %'`;
    // The dashboard test ticks this seeded reminder off and on; make sure it ends up open.
    await sql`update reminders set done = false where id = '00000000-0000-4000-8000-000000000301'`;
    await sql`delete from interviews where notes like 'E2E %'`;
    const jobs = await sql<{ id: string }[]>`select j.id from jobs j join clients c on c.id = j.client_id where c.company_name like 'E2E %'`;
    await deleteTestCandidates(jobs.map((j) => j.id));
    await sql`delete from jobs where client_id in (select id from clients where company_name like 'E2E %')`;
    await sql`delete from clients where company_name like 'E2E %'`;
  } finally {
    await sql.end();
  }
}

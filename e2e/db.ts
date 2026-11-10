import postgres from "postgres";

/**
 * Removes clients (and their jobs) that a browser test created, by exact name. Tests in other
 * workers run at the same time, so never delete by pattern. Jobs can't be deleted in the app.
 */
export async function deleteTestClients(names: string[]) {
  const url = process.env.DIRECT_URL;
  if (!url || names.length === 0) return;
  if (names.some((n) => !n.startsWith("E2E "))) throw new Error("Only test clients named 'E2E …' may be deleted");
  const sql = postgres(url, { max: 1 });
  try {
    await sql`delete from jobs where client_id in (select id from clients where company_name in ${sql(names)})`;
    await sql`delete from clients where company_name in ${sql(names)}`;
  } finally {
    await sql.end();
  }
}

/** Draft ads for a test job, as if Recruta had just written them, plus one older version. */
export async function insertTestAds(jobId: string, social: string) {
  const url = process.env.DIRECT_URL;
  if (!url) throw new Error("DIRECT_URL is missing");
  const sql = postgres(url, { max: 1 });
  try {
    await sql`insert into job_ads (job_id, kind, tone, content, hashtags, is_current, status, created_at)
      values (${jobId}, 'linkedin', 'professional', 'Old LinkedIn version', '[]'::jsonb, false, 'draft', now() - interval '1 day')`;
    await sql`insert into job_ads (job_id, kind, tone, content, hashtags, is_current, status, model, prompt_version)
      values (${jobId}, 'linkedin', 'professional', ${"We're hiring: Ads Test Role, Nairobi\n- Lead the team\n#Hiring #NairobiJobs"}, '["#Hiring","#NairobiJobs"]'::jsonb, true, 'draft', 'claude-opus-5-5', 'generate_ads@test'),
             (${jobId}, 'social', 'professional', ${social}, '["#Hiring"]'::jsonb, true, 'draft', 'claude-opus-5-5', 'generate_ads@test')`;
  } finally {
    await sql.end();
  }
}

/**
 * Removes the candidates attached only to the given test jobs, and their CV files in storage.
 * Call before deleteTestClients, which removes the jobs themselves.
 */
export async function deleteTestCandidates(jobIds: string[]) {
  const url = process.env.DIRECT_URL;
  if (!url || jobIds.length === 0) return;
  const sql = postgres(url, { max: 1 });
  try {
    const rows = await sql<{ id: string; cv_file_path: string | null }[]>`
      select distinct c.id, c.cv_file_path from candidates c
      join applications a on a.candidate_id = c.id
      where a.job_id in ${sql(jobIds)}
        and not exists (select 1 from applications o where o.candidate_id = c.id and o.job_id not in ${sql(jobIds)})`;
    const paths = rows.map((r) => r.cv_file_path).filter((p): p is string => !!p);
    if (paths.length) {
      const { createClient } = await import("@supabase/supabase-js");
      const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
      await admin.storage.from("cvs").remove(paths);
    }
    if (rows.length) await sql`delete from candidates where id in ${sql(rows.map((r) => r.id))}`;
  } finally {
    await sql.end();
  }
}

/** Whether a real calendar link exists, so tests don't replace the recruiter's own. */
export async function hasCalendarFeed() {
  const url = process.env.DIRECT_URL;
  if (!url) return false;
  const sql = postgres(url, { max: 1 });
  try {
    const [row] = await sql<{ n: number }[]>`select count(*)::int as n from calendar_feeds`;
    return row.n > 0;
  } finally {
    await sql.end();
  }
}

/** Whether the recruiter has saved a profile, so tests don't overwrite it. */
export async function hasProfile() {
  const url = process.env.DIRECT_URL;
  if (!url) return false;
  const sql = postgres(url, { max: 1 });
  try {
    const [row] = await sql<{ n: number }[]>`select count(*)::int as n from recruiter_profile`;
    return row.n > 0;
  } finally {
    await sql.end();
  }
}

/** Remove a profile a test created. Only called when no real profile existed before the test. */
export async function deleteTestProfile() {
  const url = process.env.DIRECT_URL;
  if (!url) return;
  const sql = postgres(url, { max: 1 });
  try {
    await sql`delete from recruiter_profile where username = 'e2e.tester'`;
  } finally {
    await sql.end();
  }
}

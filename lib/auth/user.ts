import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string | null };

/**
 * The signed-in recruiter, verified with Supabase. Redirects to /login when there isn't one.
 * Reads the request, so call it inside a <Suspense> boundary, and again in every server action.
 */
export async function requireUser(): Promise<CurrentUser> {
  // Token checks compare expiry with the clock, which can't happen while prerendering.
  await connection();
  return verifyUser();
}

/** The signed-in recruiter, or null. For route handlers, which answer 401 instead of redirecting. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  await connection();
  return readUser();
}

// One check per request: a page with several data loaders still asks Supabase only once.
const readUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
});

async function verifyUser(): Promise<CurrentUser> {
  const user = await readUser();
  if (!user) redirect("/login");
  return user;
}

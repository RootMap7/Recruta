import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";

/** The private bucket for CVs. Files are only ever reached through short-lived signed URLs. */
export const CV_BUCKET = "cvs";
/** The private bucket for the recruiter's profile photo, served only to the signed-in recruiter. */
export const PHOTO_BUCKET = "photos";

let admin: SupabaseClient | undefined;

/**
 * Service-role client for Storage. It bypasses every access rule, so it stays server-only
 * and is used only after requireUser() has checked the recruiter.
 */
export function supabaseAdmin(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing. Add it to .env.local.");
  admin ??= createClient(publicEnv().NEXT_PUBLIC_SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return admin;
}

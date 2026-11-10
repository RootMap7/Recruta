"use server";

import { AuthApiError, AuthRetryableFetchError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { IDLE_COOKIE, idleCookieOptions, safeNextPath } from "@/lib/auth/idle";
import type { ActionResult } from "@/lib/result";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const signInSchema = z.object({
  email: z.email("Enter a full email address, like you@example.com"),
  password: z.string().min(1, "Enter your password"),
  next: z.string().optional(),
});

/** The email comes back on failure so the form can keep it after React resets the form. */
export type SignInState = (ActionResult<null, "email" | "password"> & { email?: string }) | null;

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = signInSchema.safeParse({
    email,
    password: String(formData.get("password") ?? ""),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: Partial<Record<"email" | "password", string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if ((key === "email" || key === "password") && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Check the highlighted fields.", fieldErrors, email };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error instanceof AuthRetryableFetchError) {
      return { ok: false, error: "Recruta couldn't reach the sign-in service. Check your connection and try again.", email };
    }
    if (error instanceof AuthApiError && error.status === 429) {
      return { ok: false, error: "Too many sign-in attempts. Wait a few minutes, then try again.", email };
    }
    if (error instanceof AuthApiError && error.code === "email_not_confirmed") {
      return { ok: false, error: "This account isn't confirmed yet. Confirm it in Supabase, then sign in.", email };
    }
    return { ok: false, error: "That email and password don't match. Check them and try again.", email };
  }

  (await cookies()).set(IDLE_COOKIE, String(Date.now()), idleCookieOptions);
  redirect(safeNextPath(parsed.data.next));
}

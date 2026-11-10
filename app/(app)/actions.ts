"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { IDLE_COOKIE } from "@/lib/auth/idle";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut({ scope: "local" });
  (await cookies()).delete(IDLE_COOKIE);
  redirect("/login");
}

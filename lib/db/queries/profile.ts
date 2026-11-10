import "server-only";
import { cacheTag } from "next/cache";
import { requireUser } from "@/lib/auth/user";
import { db } from "../index.ts";
import { recruiterProfile } from "../schema/index.ts";

/** The recruiter's profile, or null before it's first saved. */
export async function getProfile() {
  await requireUser();
  return readProfile();
}

async function readProfile() {
  "use cache";
  cacheTag("profile");
  const [row] = await db.select().from(recruiterProfile).limit(1);
  return row ?? null;
}

export type Profile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;

/**
 * Where the browser loads the profile photo. The stored path is random and changes with every
 * upload, so it doubles as a cache-busting version.
 */
export function profilePhotoUrl(profile: Pick<Profile, "photoPath"> | null): string | null {
  if (!profile?.photoPath) return null;
  const version = profile.photoPath.split("/").pop()?.split(".")[0] ?? "";
  return `/api/profile/photo?v=${version}`;
}

/** What an invoice can't be sent without, in the recruiter's words. Empty when nothing is missing. */
export function missingForInvoices(profile: Profile | null): string[] {
  return [
    !profile?.fullName && "your name",
    !profile?.phone && "phone",
    !profile?.kraPin && "KRA PIN",
    !profile?.mpesaPaybill && !profile?.mpesaTill && !profile?.bankAccountNumber && "how clients pay you",
  ].filter((v): v is string => Boolean(v));
}

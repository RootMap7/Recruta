"use server";

import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { recruiterProfile } from "@/lib/db/schema";
import { detectImage, MAX_PHOTO_BYTES } from "@/lib/files/detect";
import { issuesToFieldErrors } from "@/lib/forms/zod-resolver";
import type { ActionResult } from "@/lib/result";
import { PHOTO_BUCKET, supabaseAdmin } from "@/lib/supabase/admin";
import { profileSchema } from "@/lib/validation/profile";

/** Save the profile. The first save creates the single row; later saves update it. */
export async function saveProfile(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: issuesToFieldErrors(parsed.error.issues) };
  try {
    await db
      .insert(recruiterProfile)
      .values({ ...parsed.data, singleton: true })
      .onConflictDoUpdate({ target: recruiterProfile.singleton, set: parsed.data });
  } catch {
    return { ok: false, error: "Your profile wasn't saved. Check your connection and try again." };
  }
  updateTag("profile");
  return { ok: true, data: null };
}

async function currentPhotoPath(): Promise<string | null> {
  const [row] = await db.select({ photoPath: recruiterProfile.photoPath }).from(recruiterProfile).limit(1);
  return row?.photoPath ?? null;
}

/** Point the profile at a new photo (or none), creating the row if this is the first thing saved. */
async function setPhotoPath(photoPath: string | null) {
  await db
    .insert(recruiterProfile)
    .values({ singleton: true, photoPath })
    .onConflictDoUpdate({ target: recruiterProfile.singleton, set: { photoPath } });
}

/**
 * Upload a new profile photo. The browser has already cropped it square and shrunk it, but the
 * file is checked again here by its bytes, not its name or claimed type.
 */
export async function uploadProfilePhoto(formData: FormData): Promise<ActionResult> {
  await requireUser();
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a photo to upload." };
  if (file.size > MAX_PHOTO_BYTES) return { ok: false, error: "This photo is too large. Choose a JPEG, PNG or WebP under 2 MB." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImage(bytes);
  if (!kind) return { ok: false, error: "That file isn't a photo Recruta can use. Choose a JPEG, PNG or WebP." };

  const storage = supabaseAdmin().storage.from(PHOTO_BUCKET);
  const path = `profile/${crypto.randomUUID()}.${kind === "jpeg" ? "jpg" : kind}`;
  const { error } = await storage.upload(path, bytes, { contentType: `image/${kind}`, upsert: false });
  if (error) return { ok: false, error: "Your photo wasn't uploaded. Check your connection and try again." };

  const previous = await currentPhotoPath();
  try {
    await setPhotoPath(path);
  } catch {
    await storage.remove([path]);
    return { ok: false, error: "Your photo wasn't saved. Check your connection and try again." };
  }
  if (previous) await storage.remove([previous]);
  updateTag("profile");
  return { ok: true, data: null };
}

/** Remove the profile photo; initials show in its place. */
export async function removeProfilePhoto(): Promise<ActionResult> {
  await requireUser();
  const previous = await currentPhotoPath();
  if (!previous) return { ok: true, data: null };
  try {
    await setPhotoPath(null);
  } catch {
    return { ok: false, error: "Your photo wasn't removed. Check your connection and try again." };
  }
  await supabaseAdmin().storage.from(PHOTO_BUCKET).remove([previous]);
  updateTag("profile");
  return { ok: true, data: null };
}

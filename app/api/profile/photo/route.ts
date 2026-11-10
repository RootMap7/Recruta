import { getCurrentUser } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { recruiterProfile } from "@/lib/db/schema";
import { detectImage, IMAGE_CONTENT_TYPES } from "@/lib/files/detect";
import { PHOTO_BUCKET, supabaseAdmin } from "@/lib/supabase/admin";

/**
 * The recruiter's profile photo, streamed from the private bucket to the signed-in recruiter only.
 * The URL carries a version that changes with each upload, so the browser may keep it.
 */
export async function GET() {
  if (!(await getCurrentUser())) return new Response("Sign in to see this photo.", { status: 401 });

  const [row] = await db.select({ photoPath: recruiterProfile.photoPath }).from(recruiterProfile).limit(1);
  if (!row?.photoPath) return new Response("Not found", { status: 404 });

  const { data, error } = await supabaseAdmin().storage.from(PHOTO_BUCKET).download(row.photoPath);
  if (error || !data) return new Response("Not found", { status: 404 });

  const bytes = new Uint8Array(await data.arrayBuffer());
  const kind = detectImage(bytes);
  if (!kind) return new Response("Not found", { status: 404 });

  return new Response(bytes, {
    headers: {
      "Content-Type": IMAGE_CONTENT_TYPES[kind],
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}

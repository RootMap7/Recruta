"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/user";
import { addCandidateToJob, type AddOutcome } from "@/lib/cv/add-candidate";
import { extractContacts } from "@/lib/cv/contacts";
import { MIN_CV_TEXT, extractCvText } from "@/lib/cv/text";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { detectDocument } from "@/lib/files/detect";
import type { ActionResult } from "@/lib/result";
import { CV_BUCKET, supabaseAdmin } from "@/lib/supabase/admin";
import { MAX_CV_BYTES, MAX_FILES_PER_BATCH, consentSchema, cvExtension } from "@/lib/validation/upload";

const CONTENT_TYPES = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

export type PreparedUpload = { ok: true; path: string; signedUrl: string; contentType: string } | { ok: false; error: string };

const prepareInput = z.object({
  jobId: z.uuid(),
  files: z.array(z.object({ name: z.string().max(255), size: z.number().int().nonnegative() })).min(1).max(MAX_FILES_PER_BATCH),
});

/**
 * One-time upload links into the private CV bucket, so files go straight from the browser to
 * storage. Paths are random and never contain a candidate's name.
 */
export async function prepareCvUploads(raw: { jobId: string; files: { name: string; size: number }[] }): Promise<ActionResult<PreparedUpload[]>> {
  await requireUser();
  const parsed = prepareInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: `Choose between 1 and ${MAX_FILES_PER_BATCH} CVs at a time.` };
  const { jobId, files } = parsed.data;
  const [job] = await db.select({ id: jobs.id }).from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (!job) return { ok: false, error: "This job no longer exists. Go back to Jobs." };

  const storage = supabaseAdmin().storage.from(CV_BUCKET);
  const prepared = await Promise.all(
    files.map(async (file): Promise<PreparedUpload> => {
      const ext = cvExtension(file.name);
      if (!ext) return { ok: false, error: "Upload a PDF or DOCX file." };
      if (file.size === 0) return { ok: false, error: "This file is empty." };
      if (file.size > MAX_CV_BYTES) return { ok: false, error: "This file is over 10 MB. Save a smaller copy and try again." };
      const path = `${jobId}/${crypto.randomUUID()}.${ext}`;
      const { data, error } = await storage.createSignedUploadUrl(path);
      if (error || !data) return { ok: false, error: "Recruta couldn't prepare the upload. Try again." };
      return { ok: true, path, signedUrl: data.signedUrl, contentType: CONTENT_TYPES[ext] };
    }),
  );
  return { ok: true, data: prepared };
}

const addInput = z.object({
  jobId: z.uuid(),
  path: z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(pdf|docx)$/),
  fileName: z.string().max(255),
  consent: consentSchema,
});

export type UploadResult = Omit<AddOutcome, "replacedPath"> & { warning: string | null };

/** Read an uploaded CV, pull out the candidate's details and add them to the job. */
export async function addUploadedCv(raw: unknown): Promise<ActionResult<UploadResult>> {
  await requireUser();
  const parsed = addInput.safeParse(raw);
  if (!parsed.success || !parsed.data.path.startsWith(`${parsed.data.jobId}/`)) {
    return { ok: false, error: "Reload the page and upload this CV again." };
  }
  const { jobId, path, fileName, consent } = parsed.data;
  const storage = supabaseAdmin().storage.from(CV_BUCKET);
  const discard = () => storage.remove([path]);

  const { data: blob, error } = await storage.download(path);
  if (error || !blob) return { ok: false, error: "The upload didn't finish. Upload this CV again." };
  const bytes = new Uint8Array(await blob.arrayBuffer());

  // The browser's word for the file type isn't trusted: check the bytes.
  const kind = detectDocument(bytes);
  if (!kind) {
    await discard();
    return { ok: false, error: "This isn't a PDF or Word document, whatever its name says. Upload the CV as PDF or DOCX." };
  }

  let text: string;
  try {
    text = (await extractCvText(bytes, kind)).text;
  } catch {
    await discard();
    return { ok: false, error: "This file couldn't be opened. Save it again as PDF and upload that." };
  }
  const contacts = extractContacts(text, fileName);

  let result: AddOutcome | null = null;
  for (let attempt = 0; attempt < 2 && !result; attempt++) {
    try {
      result = await addCandidateToJob({ jobId, path, fileName, text, contacts, consent });
    } catch (e) {
      // A duplicate of this CV may have been added a moment ago in the same batch: look again once.
      if (attempt === 1 || (e as { code?: string })?.code !== "23505") {
        await discard();
        return {
          ok: false,
          error:
            (e as { code?: string })?.code === "23505"
              ? "This CV's email and phone belong to two different candidates. Check them before uploading it again."
              : "The candidate wasn't saved. Check your connection and upload this CV again.",
        };
      }
    }
  }
  if (!result) return { ok: false, error: "The candidate wasn't saved. Upload this CV again." };

  if (result.replacedPath) await storage.remove([result.replacedPath]);
  updateTag("applications");
  updateTag(`job:${jobId}:applications`);
  updateTag("jobs");

  const warning =
    text.length < MIN_CV_TEXT
      ? "No text could be read from this CV, so it's probably a scan. Check the candidate's name and details."
      : !contacts.fullName
        ? "Recruta couldn't find a name on this CV. Check the name."
        : !contacts.email && !contacts.phone
          ? "No email or phone number was found on this CV."
          : null;
  return { ok: true, data: { outcome: result.outcome, candidateId: result.candidateId, name: result.name, warning } };
}

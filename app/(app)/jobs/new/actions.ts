"use server";

import mammoth from "mammoth";
import { z } from "zod";
import { briefToFormValues } from "@/lib/ai/brief-to-form";
import { extractBrief, type BriefSource } from "@/lib/ai/extract-brief";
import { requireUser } from "@/lib/auth/user";
import { MAX_DOCUMENT_BYTES, detectDocument } from "@/lib/files/detect";
import type { ActionResult } from "@/lib/result";
import type { JobFormValues } from "@/lib/validation/job";

export type BriefDraft = {
  values: JobFormValues;
  /** Where the draft came from, for the Recruta draft label: "pasted text" or the file name. */
  source: string;
};

const MAX_TEXT = 60_000;
const clientIdSchema = z.uuid().or(z.literal(""));

/** Read a pasted or uploaded job description and return a draft brief. Saves nothing. */
export async function draftBrief(formData: FormData): Promise<ActionResult<BriefDraft>> {
  await requireUser();
  const clientId = clientIdSchema.catch("").parse(formData.get("clientId") ?? "");
  const file = formData.get("file");
  const pasted = String(formData.get("text") ?? "").trim();

  let source: BriefSource;
  let rawText = "";
  let sourceLabel = "pasted text";

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_DOCUMENT_BYTES) return { ok: false, error: "Upload a PDF or DOCX under 4 MB, or paste the text instead." };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = detectDocument(bytes);
    if (!kind) return { ok: false, error: "That file isn't a PDF or Word document. Upload a PDF or DOCX, or paste the text instead." };
    sourceLabel = file.name.slice(0, 120);
    if (kind === "pdf") {
      source = { kind: "pdf", base64: Buffer.from(bytes).toString("base64") };
    } else {
      try {
        rawText = (await mammoth.extractRawText({ buffer: Buffer.from(bytes) })).value.trim();
      } catch {
        return { ok: false, error: "That Word document couldn't be opened. Save it again as DOCX or PDF, or paste the text instead." };
      }
      if (rawText.length < 40) return { ok: false, error: "That document has almost no text in it. Paste the job description instead." };
      source = { kind: "text", text: rawText.slice(0, MAX_TEXT) };
    }
  } else {
    if (pasted.length < 40) return { ok: false, error: "Paste the full job description, at least a few lines, or upload it as a file." };
    if (pasted.length > MAX_TEXT) return { ok: false, error: "That's longer than a job description usually is. Paste the main sections only." };
    rawText = pasted;
    source = { kind: "text", text: pasted };
  }

  const result = await extractBrief(source);
  if (!result.ok) return { ok: false, error: result.error };

  const values = briefToFormValues(result.brief, clientId);
  values.rawBriefText = rawText;
  values.aiDraft = { model: result.model, promptVersion: result.promptVersion };
  return { ok: true, data: { values, source: sourceLabel } };
}

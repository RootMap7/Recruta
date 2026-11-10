import "server-only";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import type { DocumentKind } from "../files/detect.ts";

export type CvText = { text: string; pages: number | null };

/** The text of a CV. A scanned PDF has none, which the caller reports rather than fails on. */
export async function extractCvText(bytes: Uint8Array, kind: DocumentKind): Promise<CvText> {
  if (kind === "docx") {
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return { text: tidy(value), pages: null };
  }
  const parser = new PDFParse({ data: bytes });
  try {
    const result = await parser.getText();
    // pdf-parse marks page breaks with "-- 1 of 2 --" lines; they aren't part of the CV.
    return { text: tidy(result.text.replace(/^-- \d+ of \d+ --$/gm, "")), pages: result.total ?? null };
  } finally {
    await parser.destroy();
  }
}

/** Collapse the spacing PDFs and Word leave behind, keeping line breaks. */
function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\t ]+/g, " ")
    .replace(/ {2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Fewer characters than this means there's no real text layer, usually a scan. */
export const MIN_CV_TEXT = 80;

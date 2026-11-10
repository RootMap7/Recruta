export type DocumentKind = "pdf" | "docx";

/**
 * What a file really is, from its first bytes rather than its name or the browser's claim.
 * PDF starts with "%PDF-". DOCX is a ZIP ("PK\x03\x04") holding word/document.xml.
 */
export function detectDocument(bytes: Uint8Array): DocumentKind | null {
  const head = String.fromCharCode(...bytes.subarray(0, 5));
  if (head === "%PDF-") return "pdf";
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    // Look for the Word part name in the ZIP's local file headers.
    const sample = new TextDecoder("latin1").decode(bytes.subarray(0, Math.min(bytes.length, 64 * 1024)));
    if (sample.includes("word/")) return "docx";
  }
  return null;
}

/** Vercel caps a request body at 4.5 MB, so uploads through a server action stay under 4 MB. */
export const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;

export type ImageKind = "jpeg" | "png" | "webp";

/** What an image really is, from its first bytes: JPEG (FF D8 FF), PNG, or WebP (RIFF....WEBP). */
export function detectImage(bytes: Uint8Array): ImageKind | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) return "png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export const IMAGE_CONTENT_TYPES: Record<ImageKind, string> = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** The browser shrinks photos to 512px before upload, so anything near this is not a resized photo. */
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

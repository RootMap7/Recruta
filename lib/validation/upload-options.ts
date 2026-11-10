// Kept apart from the Zod schema so the upload page can use them without loading Zod.

export const UPLOAD_SOURCES = {
  email: "Email",
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  referral: "Referral",
  other: "Somewhere else",
} as const;

export const CONSENT_METHODS = {
  email_reply: "They emailed their CV to me",
  whatsapp_message: "They sent their CV on WhatsApp",
  verbal: "They agreed by phone or in person",
  other: "Another way",
} as const;

export const MAX_CV_BYTES = 10 * 1024 * 1024;
export const MAX_FILES_PER_BATCH = 100;

/** The file name's extension, for a quick check before upload. The server checks contents. */
export function cvExtension(name: string): "pdf" | "docx" | null {
  const ext = name.toLowerCase().split(".").pop();
  return ext === "pdf" || ext === "docx" ? ext : null;
}

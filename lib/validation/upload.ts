import { z } from "zod";
import { CONSENT_METHODS, UPLOAD_SOURCES } from "./upload-options.ts";

export * from "./upload-options.ts";

/**
 * How a batch of manually uploaded CVs came in, and how consent to process them was obtained
 * (Kenya Data Protection Act 2019). Applied to every CV in the batch.
 */
export const consentSchema = z
  .object({
    source: z.enum(Object.keys(UPLOAD_SOURCES) as [keyof typeof UPLOAD_SOURCES, ...(keyof typeof UPLOAD_SOURCES)[]], {
      message: "Choose where these CVs came from",
    }),
    consentMethod: z.enum(Object.keys(CONSENT_METHODS) as [keyof typeof CONSENT_METHODS, ...(keyof typeof CONSENT_METHODS)[]], {
      message: "Choose how the candidates agreed to share their CVs",
    }),
    consentNote: z.string().trim().max(500, "Keep the note under 500 characters"),
  })
  .refine((v) => v.consentMethod !== "other" || v.consentNote.length > 0, {
    path: ["consentNote"],
    message: "Say how consent was obtained",
  });

export type UploadConsent = z.infer<typeof consentSchema>;

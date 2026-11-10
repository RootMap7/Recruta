import "server-only";
import { eq, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { activityLog, applications, candidates } from "@/lib/db/schema";
import type { UploadConsent } from "@/lib/validation/upload";
import type { CvContacts } from "./contacts";

export type AddOutcome = {
  outcome: "added" | "matched" | "already";
  candidateId: string;
  name: string;
  /** The CV file this one replaced, to delete from storage once the database has committed. */
  replacedPath: string | null;
};

const MAX_STORED_TEXT = 100_000;

/**
 * Add a CV's candidate to a job. A candidate with the same email or phone is the same person:
 * their record gets the newer CV and any missing details, never a second record.
 */
export async function addCandidateToJob(input: {
  jobId: string;
  path: string;
  fileName: string;
  text: string;
  contacts: CvContacts;
  consent: UploadConsent;
}): Promise<AddOutcome> {
  const { jobId, path, fileName, text, contacts, consent } = input;
  const matchers = [
    ...(contacts.email ? [eq(candidates.email, contacts.email)] : []),
    ...(contacts.phone ? [eq(candidates.phone, contacts.phone)] : []),
  ];

  return db.transaction(async (tx) => {
    const existing = matchers.length
      ? await tx
          .select({ id: candidates.id, fullName: candidates.fullName, email: candidates.email, phone: candidates.phone, linkedinUrl: candidates.linkedinUrl, cvFilePath: candidates.cvFilePath, consentAt: candidates.consentAt })
          .from(candidates)
          .where(or(...matchers))
          // Prefer the email match when email and phone point at different people.
          .orderBy(contacts.email ? sql`(${candidates.email} = ${contacts.email}) desc nulls last` : candidates.createdAt)
          .limit(1)
      : [];

    let candidateId: string;
    let name: string;
    let replacedPath: string | null = null;
    const now = new Date();

    if (existing[0]) {
      const c = existing[0];
      candidateId = c.id;
      name = c.fullName;
      replacedPath = c.cvFilePath && c.cvFilePath !== path ? c.cvFilePath : null;
      await tx
        .update(candidates)
        .set({
          cvFilePath: path,
          cvText: text.slice(0, MAX_STORED_TEXT),
          email: c.email ?? contacts.email,
          phone: c.phone ?? contacts.phone,
          linkedinUrl: c.linkedinUrl ?? contacts.linkedinUrl,
          ...(c.consentAt ? {} : { consentAt: now, consentMethod: consent.consentMethod, consentNote: consent.consentNote || null }),
        })
        .where(eq(candidates.id, c.id));
    } else {
      name = contacts.fullName ?? fileName.replace(/\.[a-z0-9]+$/i, "").slice(0, 120);
      const [row] = await tx
        .insert(candidates)
        .values({
          fullName: name,
          email: contacts.email,
          phone: contacts.phone,
          linkedinUrl: contacts.linkedinUrl,
          cvFilePath: path,
          cvText: text.slice(0, MAX_STORED_TEXT),
          source: consent.source,
          consentAt: now,
          consentMethod: consent.consentMethod,
          consentNote: consent.consentNote || null,
        })
        .returning({ id: candidates.id });
      candidateId = row.id;
    }

    const inserted = await tx
      .insert(applications)
      .values({ jobId, candidateId })
      .onConflictDoNothing({ target: [applications.jobId, applications.candidateId] })
      .returning({ id: applications.id });

    const outcome: AddOutcome["outcome"] = inserted.length === 0 ? "already" : existing[0] ? "matched" : "added";
    // Activity never holds CV text or contact details.
    await tx.insert(activityLog).values({ entityType: "candidate", entityId: candidateId, action: "cv.uploaded", details: { jobId, outcome } });
    return { outcome, candidateId, name, replacedPath };
  });
}

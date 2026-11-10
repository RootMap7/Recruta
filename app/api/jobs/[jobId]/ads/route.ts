import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { generateAds, type AdEvent } from "@/lib/ai/generate-ads";
import { getCurrentUser } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { adsTag } from "@/lib/db/queries/ads";
import { activityLog, clients, jobAds, jobs } from "@/lib/db/schema";

// Streaming text needs a route handler; everything else uses server actions.
export const maxDuration = 90;

const bodySchema = z.object({
  tone: z.enum(["professional", "friendly"]),
  includeSalary: z.boolean(),
  confidential: z.boolean(),
});

export type AdStreamMessage = AdEvent | { type: "saved"; linkedinId: string; socialId: string };

/** Streams newly written ads as newline-delimited JSON, then saves them as the current drafts. */
export async function POST(request: Request, { params }: RouteContext<"/api/jobs/[jobId]/ads">) {
  if (!(await getCurrentUser())) return Response.json({ error: "Sign in again to write ads." }, { status: 401 });

  const { jobId } = await params;
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!z.uuid().safeParse(jobId).success || !body.success) {
    return Response.json({ error: "Reload the page and try again." }, { status: 400 });
  }

  const [row] = await db
    .select({ job: jobs, clientName: clients.companyName, industry: clients.industry })
    .from(jobs)
    .innerJoin(clients, eq(clients.id, jobs.clientId))
    .where(eq(jobs.id, jobId))
    .limit(1);
  if (!row) return Response.json({ error: "This job no longer exists." }, { status: 404 });

  const applyLink = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/apply/${row.job.applySlug}`;
  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController, message: AdStreamMessage) =>
    controller.enqueue(encoder.encode(`${JSON.stringify(message)}\n`));

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of generateAds({ ...row.job, clientName: row.clientName, industry: row.industry }, body.data, applyLink)) {
          send(controller, event);
          if (event.type !== "done") continue;

          // New versions become current; earlier ones are kept as history.
          const ids = await db.transaction(async (tx) => {
            await tx.update(jobAds).set({ isCurrent: false }).where(and(eq(jobAds.jobId, jobId), eq(jobAds.isCurrent, true)));
            const common = { jobId, tone: body.data.tone, hashtags: event.hashtags, isCurrent: true, model: event.model, promptVersion: event.promptVersion };
            const [linkedin] = await tx.insert(jobAds).values({ ...common, kind: "linkedin", content: event.linkedin }).returning({ id: jobAds.id });
            const [social] = await tx.insert(jobAds).values({ ...common, kind: "social", content: event.social }).returning({ id: jobAds.id });
            await tx.insert(activityLog).values({ entityType: "job", entityId: jobId, action: "ads.generated", details: { tone: body.data.tone } });
            return { linkedinId: linkedin.id, socialId: social.id };
          });
          revalidateTag(adsTag(jobId), { expire: 0 });
          send(controller, { type: "saved", ...ids });
        }
      } catch {
        send(controller, { type: "error", message: "The ads weren't saved. Check your connection and try again." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}

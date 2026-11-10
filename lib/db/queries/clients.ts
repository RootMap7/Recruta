import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/user";
import { db } from "../index.ts";
import { clientContacts, clients, jobs } from "../schema/index.ts";

const uuid = z.uuid();

/** The client with its contacts and jobs, or null if the id doesn't match one. */
export async function getClient(clientId: string) {
  await requireUser();
  if (!uuid.safeParse(clientId).success) return null;
  return readClient(clientId);
}

async function readClient(clientId: string) {
  "use cache";
  cacheTag("clients", `client:${clientId}`, "jobs");
  const [client] = await db.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  if (!client) return null;
  const [contacts, clientJobs] = await Promise.all([
    db.select().from(clientContacts).where(eq(clientContacts.clientId, clientId)).orderBy(asc(clientContacts.createdAt)),
    db
      .select({ id: jobs.id, title: jobs.title, status: jobs.status, deadline: jobs.deadline, createdAt: jobs.createdAt })
      .from(jobs)
      .where(eq(jobs.clientId, clientId))
      .orderBy(desc(jobs.createdAt)),
  ]);
  return { client, contacts, jobs: clientJobs };
}

export type ClientDetail = NonNullable<Awaited<ReturnType<typeof getClient>>>;

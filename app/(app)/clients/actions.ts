"use server";

import { and, count, eq, inArray, notInArray } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { activityLog, clientContacts, clients, jobs } from "@/lib/db/schema";
import { issuesToFieldErrors } from "@/lib/forms/zod-resolver";
import type { ActionResult } from "@/lib/result";
import { clientSchema } from "@/lib/validation/client";

const uuid = z.uuid();

function refresh(clientId: string) {
  updateTag("clients");
  updateTag(`client:${clientId}`);
}

/** Create a client, or update one when clientId is given. Contacts are synced to the list sent. */
export async function saveClient(input: unknown, clientId?: string): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  if (clientId !== undefined && !uuid.safeParse(clientId).success) {
    return { ok: false, error: "This client no longer exists. Go back to Clients and try again." };
  }
  const parsed = clientSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: issuesToFieldErrors(parsed.error.issues) };
  }
  const { contacts, ...fields } = parsed.data;

  try {
    const id = await db.transaction(async (tx) => {
      let id = clientId;
      if (id) {
        const updated = await tx.update(clients).set(fields).where(eq(clients.id, id)).returning({ id: clients.id });
        if (updated.length === 0) return null;
      } else {
        [{ id }] = await tx.insert(clients).values(fields).returning({ id: clients.id });
      }

      // Contacts: update the ones kept, insert new ones, delete the ones removed.
      const keptIds = contacts.map((c) => c.id).filter((v): v is string => !!v && uuid.safeParse(v).success);
      await tx
        .delete(clientContacts)
        .where(keptIds.length ? and(eq(clientContacts.clientId, id), notInArray(clientContacts.id, keptIds)) : eq(clientContacts.clientId, id));
      const existing = keptIds.length
        ? new Set(
            (await tx.select({ id: clientContacts.id }).from(clientContacts).where(and(eq(clientContacts.clientId, id), inArray(clientContacts.id, keptIds)))).map((r) => r.id),
          )
        : new Set<string>();
      for (const { id: contactId, ...contact } of contacts) {
        if (contactId && existing.has(contactId)) {
          await tx.update(clientContacts).set(contact).where(eq(clientContacts.id, contactId));
        } else {
          await tx.insert(clientContacts).values({ ...contact, clientId: id });
        }
      }

      await tx.insert(activityLog).values({
        entityType: "client",
        entityId: id,
        action: clientId ? "client.updated" : "client.created",
        details: { contacts: contacts.length },
      });
      return id;
    });

    if (!id) return { ok: false, error: "This client no longer exists. Go back to Clients and try again." };
    refresh(id);
    return { ok: true, data: { id } };
  } catch {
    return { ok: false, error: "The client wasn't saved. Check your connection and try again." };
  }
}

/** Delete a client with no jobs. Clients with jobs are kept so their history stays intact. */
export async function deleteClient(clientId: string): Promise<ActionResult> {
  await requireUser();
  if (!uuid.safeParse(clientId).success) return { ok: false, error: "This client no longer exists." };

  const [{ total }] = await db.select({ total: count() }).from(jobs).where(eq(jobs.clientId, clientId));
  if (total > 0) {
    return {
      ok: false,
      error: `This client has ${total === 1 ? "a job" : `${total} jobs`}, so it can't be deleted. Close the jobs instead; the client stays for your records.`,
    };
  }
  try {
    await db.transaction(async (tx) => {
      await tx.delete(clients).where(eq(clients.id, clientId));
      await tx.insert(activityLog).values({ entityType: "client", entityId: clientId, action: "client.deleted" });
    });
  } catch {
    return { ok: false, error: "The client wasn't deleted. Check your connection and try again." };
  }
  refresh(clientId);
  return { ok: true, data: null };
}

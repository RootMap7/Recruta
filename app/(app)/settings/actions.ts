"use server";

import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth/user";
import { hashFeedToken, newFeedToken } from "@/lib/calendar-feed";
import { db } from "@/lib/db";
import { calendarFeeds } from "@/lib/db/schema";
import type { ActionResult } from "@/lib/result";

export type CalendarLink = { https: string; webcal: string };

/** The address calendar apps should use: this site, as the browser reached it. */
async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return host ? `${proto}://${host}` : (process.env.NEXT_PUBLIC_APP_URL ?? "");
}

/**
 * Create the calendar subscription link, replacing any earlier one (which stops working).
 * The full link is only ever shown here: the database keeps a hash of it.
 */
export async function createCalendarLink(includeNames: boolean): Promise<ActionResult<CalendarLink>> {
  await requireUser();
  const token = newFeedToken();
  try {
    await db.transaction(async (tx) => {
      await tx.delete(calendarFeeds);
      await tx.insert(calendarFeeds).values({ tokenHash: hashFeedToken(token), includeNames: Boolean(includeNames) });
    });
  } catch {
    return { ok: false, error: "The link wasn't created. Check your connection and try again." };
  }
  updateTag("calendar-feed");
  const https = `${await siteOrigin()}/api/calendar/${token}.ics`;
  return { ok: true, data: { https, webcal: https.replace(/^https?:/, "webcal:") } };
}

export async function setCalendarNames(includeNames: boolean): Promise<ActionResult> {
  await requireUser();
  try {
    await db.update(calendarFeeds).set({ includeNames: Boolean(includeNames) });
  } catch {
    return { ok: false, error: "That wasn't saved. Try again." };
  }
  updateTag("calendar-feed");
  return { ok: true, data: null };
}

export async function turnOffCalendarSync(): Promise<ActionResult> {
  await requireUser();
  try {
    await db.delete(calendarFeeds);
  } catch {
    return { ok: false, error: "Sync wasn't turned off. Try again." };
  }
  updateTag("calendar-feed");
  return { ok: true, data: null };
}

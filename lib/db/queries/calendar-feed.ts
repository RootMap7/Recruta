import "server-only";
import { requireUser } from "@/lib/auth/user";
import { db } from "../index.ts";
import { calendarFeeds } from "../schema/index.ts";

/** Whether calendar sync is on, and when a calendar app last fetched it. Never the link itself. */
export async function getCalendarFeedStatus() {
  await requireUser();
  const [feed] = await db
    .select({ includeNames: calendarFeeds.includeNames, createdAt: calendarFeeds.createdAt, lastFetchedAt: calendarFeeds.lastFetchedAt })
    .from(calendarFeeds)
    .limit(1);
  return feed ?? null;
}

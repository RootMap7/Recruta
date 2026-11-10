import { eq } from "drizzle-orm";
import { buildScheduleFeed, hashFeedToken } from "@/lib/calendar-feed";
import { db } from "@/lib/db";
import { calendarFeeds } from "@/lib/db/schema";

/**
 * The calendar subscription feed: GET /api/calendar/<token>.ics
 * Calendar apps fetch it without signing in, so the long random token is the only key.
 * An unknown or revoked token gets a plain 404 that says nothing about why.
 */
export async function GET(request: Request, { params }: RouteContext<"/api/calendar/[file]">) {
  const { file } = await params;
  const token = file.replace(/\.ics$/, "");
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return new Response("Not found", { status: 404 });

  const [feed] = await db.select({ id: calendarFeeds.id, includeNames: calendarFeeds.includeNames }).from(calendarFeeds).where(eq(calendarFeeds.tokenHash, hashFeedToken(token))).limit(1);
  if (!feed) return new Response("Not found", { status: 404 });

  const origin = new URL(request.url).origin;
  const body = await buildScheduleFeed(origin, feed.includeNames);
  await db.update(calendarFeeds).set({ lastFetchedAt: new Date() }).where(eq(calendarFeeds.id, feed.id));

  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="recruta.ics"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

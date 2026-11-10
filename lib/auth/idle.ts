/** Sessions end after 12 hours without activity (CLAUDE.md: data, security and privacy). */
export const IDLE_LIMIT_MS = 12 * 60 * 60 * 1000;

/** Activity is written at most this often, so most requests don't set a cookie. */
export const IDLE_REFRESH_MS = 5 * 60 * 1000;

export const IDLE_COOKIE = "rc_last_active";

export const idleCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  // The cookie expires with the idle window, so a missing cookie also means "idle too long".
  maxAge: IDLE_LIMIT_MS / 1000,
};

export type IdleVerdict = "expired" | "refresh" | "fresh";

/**
 * Decide what to do with a signed-in request, given when the recruiter was last active.
 * A missing or unreadable timestamp counts as expired: sign-in always sets it.
 */
export function idleVerdict(lastActive: string | undefined, now: number): IdleVerdict {
  const last = Number(lastActive);
  if (!lastActive || !Number.isFinite(last) || last > now + 60_000) return "expired";
  const idleFor = now - last;
  if (idleFor > IDLE_LIMIT_MS) return "expired";
  if (idleFor > IDLE_REFRESH_MS) return "refresh";
  return "fresh";
}

/** Only allow redirects back to a path on this site. */
export function safeNextPath(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (next.startsWith("/login")) return fallback;
  return next;
}

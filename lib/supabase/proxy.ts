import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { IDLE_COOKIE, idleCookieOptions, idleVerdict, safeNextPath } from "@/lib/auth/idle";
import { publicEnv } from "@/lib/env";

/** The landing page and the files crawlers and link previews fetch alongside it. */
const PUBLIC_FILES = new Set(["/", "/robots.txt", "/sitemap.xml", "/opengraph-image"]);

/** Paths anyone can open without signing in. */
function isPublicPath(pathname: string) {
  // The calendar feed is fetched by calendar apps, which can't sign in; its token is the key.
  return (
    PUBLIC_FILES.has(pathname) || pathname === "/login" || pathname.startsWith("/apply/") || pathname.startsWith("/api/calendar/")
  );
}

/**
 * Refreshes the Supabase session cookie, ends idle sessions and redirects signed-out
 * visitors to /login. This is an optimistic check: pages and server actions still
 * verify the user themselves before touching data.
 */
export async function updateSession(request: NextRequest) {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = publicEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });

  // Don't run code between creating the client and this call: it refreshes the session.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  // Carry any refreshed or cleared auth cookies onto a redirect.
  const redirectTo = (path: string, params?: Record<string, string>) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = params ? `?${new URLSearchParams(params)}` : "";
    const redirect = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };

  if (!signedIn) {
    if (isPublicPath(pathname)) return response;
    return redirectTo("/login", pathname === "/" ? undefined : { next: pathname + search });
  }

  const verdict = idleVerdict(request.cookies.get(IDLE_COOKIE)?.value, Date.now());
  if (verdict === "expired") {
    await supabase.auth.signOut({ scope: "local" });
    const redirect = redirectTo("/login", { reason: "idle" });
    redirect.cookies.delete(IDLE_COOKIE);
    return redirect;
  }

  if (pathname === "/login") {
    return redirectTo(safeNextPath(request.nextUrl.searchParams.get("next")));
  }

  // The landing page is for visitors; the recruiter's home is the dashboard.
  if (pathname === "/") return redirectTo("/dashboard");

  if (verdict === "refresh") {
    response.cookies.set(IDLE_COOKIE, String(Date.now()), idleCookieOptions);
  }
  return response;
}

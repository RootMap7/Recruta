/**
 * The public origin, with no trailing slash. Canonical links, the sitemap and social cards need
 * absolute URLs. Set NEXT_PUBLIC_APP_URL in production; Vercel's own production domain is the fallback.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = explicit || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

export const SITE_NAME = "Recruta";
export const SITE_TAGLINE = "Brief to shortlist in an afternoon";
export const SITE_DESCRIPTION =
  "Recruta is recruitment software for independent recruiters in Kenya. Turn a client brief into a job ad, screen CVs, send shortlist packs and invoice in KES or USD.";

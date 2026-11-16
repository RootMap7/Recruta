import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Only the landing page and public apply pages are for crawlers; everything else is behind sign-in. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/$", "/apply/", "/opengraph-image"],
      disallow: "/",
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}

import type { Metadata } from "next";
import { Faq, FinalCta, Kenya, Principle } from "@/components/landing/closing";
import { FAQS, FEATURE_LIST } from "@/components/landing/content";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { People } from "@/components/landing/people";
import { SiteFooter, SiteHeader } from "@/components/landing/site-header";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";
import "@/components/landing/landing.css";

const TITLE = "Recruta: recruitment software for independent recruiters in Kenya";

// The app is private and unindexed (see the root layout). This page is the one public, indexed route.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title: TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_KE",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SITE_DESCRIPTION },
};

function structuredData() {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${url}/#organization`, name: SITE_NAME, url, areaServed: { "@type": "Country", name: "Kenya" } },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        name: SITE_NAME,
        url,
        description: SITE_TAGLINE,
        inLanguage: "en-KE",
        publisher: { "@id": `${url}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${url}/#software`,
        name: SITE_NAME,
        url,
        description: SITE_DESCRIPTION,
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "Recruitment software",
        operatingSystem: "Web",
        inLanguage: "en-KE",
        featureList: FEATURE_LIST,
        audience: { "@type": "Audience", audienceType: "Freelance and independent recruiters" },
        publisher: { "@id": `${url}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}/#faq`,
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };
}

export default function LandingPage() {
  return (
    <div className="lp-page flex min-h-dvh flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()).replace(/</g, "\\u003c") }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-30 focus:rounded-xs focus:bg-surface focus:px-4 focus:py-2 focus:text-body focus:text-ink"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <People />
        <HowItWorks />
        <Features />
        <Principle />
        <Kenya />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}

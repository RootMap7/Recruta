import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, expectNoSidewaysScroll } from "./helpers";

// Visitors are signed out, whatever the project's saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test("a signed-out visitor sees the landing page, and it can be indexed", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Brief to shortlist in an afternoon" })).toBeVisible();
  await expect(page).toHaveTitle(/recruitment software/i);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index, follow/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  await expectNoSidewaysScroll(page);
});

test("the landing page is accessible with motion off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expectNoAxeViolations(page);
});

test("structured data describes the product and its questions", async ({ page }) => {
  await page.goto("/");
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const types = (JSON.parse(json ?? "{}")["@graph"] as { "@type": string }[]).map((n) => n["@type"]);
  expect(types).toEqual(["Organization", "WebSite", "SoftwareApplication", "FAQPage"]);
});

test("crawlers can fetch robots.txt, the sitemap and the social image", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Sitemap:");
  expect((await request.get("/sitemap.xml")).ok()).toBe(true);
  const image = await request.get("/opengraph-image");
  expect(image.headers()["content-type"]).toBe("image/png");
});

test("the sign-in link leads to sign in", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

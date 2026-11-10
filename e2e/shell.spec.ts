import { expect, test, type Browser } from "@playwright/test";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

const sections = ["Dashboard", "Jobs", "Talent pool", "Clients", "Invoices"];

// Clients and Jobs show the seed data (npm run db:seed); the rest are still empty.
test("each section renders, fits the screen and passes axe", async ({ page }) => {
  for (const [path, heading] of [
    ["/dashboard", "Active jobs"],
    ["/jobs", "Finance Manager"],
    ["/talent-pool", "Your talent pool is empty"],
    ["/clients", "Mwangaza Distributors Ltd"],
    ["/invoices", "No invoices yet"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);
  }
});

test("navigation marks the current section", async ({ page, isMobile }) => {
  await page.goto("/dashboard");
  const nav = page.getByRole("navigation", { name: "Main" }).filter({ visible: true });
  await expect(nav).toHaveCount(1);
  for (const label of sections) await expect(nav.getByRole("link", { name: label })).toBeVisible();

  await nav.getByRole("link", { name: "Jobs" }).click();
  await expect(page).toHaveURL(/\/jobs$/);
  await expect(nav.getByRole("link", { name: "Jobs" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");

  if (isMobile) {
    // Bottom bar on phones, with Settings in the top bar; no sidebar.
    const box = await nav.boundingBox();
    expect(box && box.y + box.height).toBeGreaterThan(700);
    // Settings moved into the profile menu at the top right.
    await page.getByRole("button", { name: /^Profile menu/ }).click();
    await expect(page.locator("#profile-menu").getByRole("link", { name: "Settings" })).toBeVisible();
  } else {
    await expect(page.getByRole("complementary")).toBeVisible();
  }
});

test("settings shows who is signed in", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("main").getByText(process.env.E2E_EMAIL ?? "", { exact: true })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("the profile menu is top right, opens, and closes when a link is followed", async ({ page }) => {
  await page.goto("/dashboard");
  const trigger = page.getByRole("button", { name: /^Profile menu/ });
  const box = await trigger.boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  expect(box && box.x + box.width).toBeGreaterThan(width - 80);
  expect(box && box.y).toBeLessThan(56);

  const menu = page.locator("#profile-menu");
  await expect(menu).toBeHidden();
  await trigger.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByText(process.env.E2E_EMAIL ?? "", { exact: true })).toBeVisible();
  // Mid-fade text is partly transparent, which axe reads as low contrast.
  await menu.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await expectNoAxeViolations(page);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await trigger.click();
  await menu.getByRole("link", { name: "View profile" }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
  await expect(menu).toBeHidden();
  await expectNoSidewaysScroll(page);
});

test("a signed-in visit to /login goes to the dashboard", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard$/);
});

/** A separate sign-in, so ending it doesn't end the session the other tests share. */
async function freshSession(browser: Browser) {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto("/login");
  await page.getByLabel("Email").fill(process.env.E2E_EMAIL ?? "");
  await page.getByLabel("Password").fill(process.env.E2E_PASSWORD ?? "");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  return { context, page };
}

test("sign out ends the session", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "Runs once, with its own session");
  const { context, page } = await freshSession(browser);

  await page.getByRole("button", { name: /^Profile menu/ }).click();
  await page.locator("#profile-menu").getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/jobs");
  await expect(page).toHaveURL(/\/login\?next=%2Fjobs$/);
  await context.close();
});

test("an idle session is ended", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "Runs once, with its own session");
  const { context, page } = await freshSession(browser);
  // The activity cookie expires with the 12-hour window, so removing it is the same as being idle.
  await context.clearCookies({ name: "rc_last_active" });
  await page.goto("/jobs");
  await expect(page).toHaveURL(/\/login\?reason=idle$/);
  await expect(page.getByRole("status")).toBeVisible();
  await context.close();
});

test("the seeded client and job show their key facts", async ({ page }) => {
  await page.goto("/clients");
  const client = page.getByRole("listitem").filter({ hasText: "Mwangaza Distributors Ltd" });
  await expect(client).toContainText("FMCG distribution · Nairobi");
  await expect(client).toContainText("15% of annual salary");

  await page.goto("/jobs");
  const job = page.getByRole("listitem").filter({ hasText: "Finance Manager" });
  await expect(job.getByRole("heading", { level: 2, name: "Finance Manager" })).toBeVisible();
  await expect(job).toContainText("Mwangaza Distributors Ltd");
  for (const fact of ["Open", "Hybrid", "Nairobi", "5 candidates", "Closes 4 Dec 2026"]) await expect(job).toContainText(fact);
});

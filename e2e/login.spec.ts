import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, expectNoSidewaysScroll } from "./helpers";

// These run signed out, whatever the project's saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test("signed-out visitors are sent to sign in, keeping where they were going", async ({ page }) => {
  await page.goto("/jobs");
  await expect(page).toHaveURL(/\/login\?next=%2Fjobs$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
});

test("the design page needs sign-in too", async ({ page }) => {
  await page.goto("/design");
  await expect(page).toHaveURL(/\/login\?next=%2Fdesign$/);
});

test("the sign-in page is accessible and fits the screen", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
});

test("empty fields get an error next to each field", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Enter a full email address, like you@example.com")).toBeVisible();
  await expect(page.getByText("Enter your password")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
});

test("a wrong password says what to do and keeps the email", async ({ page }, testInfo) => {
  // One real call to Supabase is enough; skip the other widths to stay clear of rate limits.
  test.skip(testInfo.project.name !== "desktop-1280", "Runs once, at desktop width");
  await page.goto("/login");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(/don't match|Too many sign-in attempts/);
  await expect(page.getByLabel("Email")).toHaveValue("nobody@example.com");
});

test("an idle sign-out explains itself", async ({ page }) => {
  await page.goto("/login?reason=idle");
  await expect(page.getByRole("status")).toHaveText(/signed out after 12 hours without activity/);
});

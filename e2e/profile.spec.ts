import { expect, test, type Page } from "@playwright/test";
import { deleteTestProfile, hasProfile } from "./db";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

const box = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });

test("fill in the profile: errors say what to fix, then it shows across the app", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "One profile: runs once");
  test.skip(await hasProfile(), "A real profile exists; this test would overwrite it");

  try {
    await page.goto("/profile");
    await expect(page.getByText("4 details missing")).toBeVisible();
    await expect(page.getByText("Still needed for invoices: your name, phone, KRA PIN, how clients pay you.")).toBeVisible();
    await expectNoAxeViolations(page);
    await page.getByRole("link", { name: "Edit profile" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Edit profile" })).toBeVisible();
    await expect(box(page, "Full name")).toBeVisible();
    await expectNoAxeViolations(page);

    await box(page, "KRA PIN").fill("12345");
    await box(page, "M-Pesa Paybill number").fill("247247");
    await page.getByRole("checkbox", { name: /registered for VAT/ }).check();
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByText("Enter the KRA PIN as on your certificate, like A012345678Z")).toBeVisible();
    await expect(page.getByText(/Say what clients should enter as the account/)).toBeVisible();

    await box(page, "Full name").fill("Test Recruiter");
    await box(page, "Username").fill("E2E.Tester");
    await box(page, "Phone").fill("0700 000 777");
    await box(page, "KRA PIN").fill("a012345678z");
    await box(page, "Paybill account to enter").fill("Client name");
    await box(page, "Trading name").fill("Test Talent Ltd");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Profile saved." })).toBeVisible();

    // Reload: stored tidily.
    await page.reload();
    await expect(box(page, "KRA PIN")).toHaveValue("A012345678Z");
    await expect(box(page, "Username")).toHaveValue("e2e.tester");
    await expect(box(page, "Phone")).toHaveValue("+254 700 000 777");
    await expectNoSidewaysScroll(page);

    await page.goto("/profile");
    await expect(page.getByRole("heading", { level: 2, name: "Test Recruiter" })).toBeVisible();
    await expect(page.getByText("@e2e.tester")).toBeVisible();
    await expect(page.getByText("Test Talent Ltd")).toBeVisible();
    await expect(page.getByText("+254 700 000 777")).toBeVisible();
    await expect(page.getByText("A012345678Z")).toBeVisible();
    await expect(page.getByText("Still needed")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Profile menu: Test Recruiter/ })).toBeVisible();

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Good (morning|afternoon|evening), Test$/);
  } finally {
    await deleteTestProfile();
  }
});

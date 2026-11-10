import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { deleteTestClients } from "./db";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

const box = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });

test("the intake explains itself and checks input before calling Claude", async ({ page }) => {
  await page.goto("/jobs/new");
  await expect(page.getByRole("heading", { name: "Start from the job description" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  // Too short: refused on the server before any AI call.
  await box(page, "Job description").fill("Finance manager");
  await page.getByRole("button", { name: "Draft the brief" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(/Paste the full job description/);

  // A file whose contents aren't a PDF or DOCX, whatever its name says.
  await page.locator('input[type="file"]').setInputFiles({ name: "brief.pdf", mimeType: "application/pdf", buffer: Buffer.from("not really a pdf") });
  await expect(page.getByText("brief.pdf")).toBeVisible();
  await expect(box(page, "Job description")).toBeDisabled();
  await page.getByRole("button", { name: "Draft the brief" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(/isn't a PDF or Word document/);
  await page.getByRole("button", { name: "Remove brief.pdf" }).click();
  await expect(box(page, "Job description")).toBeEnabled();
});

test("fill in by hand skips the draft", async ({ page }) => {
  await page.goto("/jobs/new");
  await page.getByRole("button", { name: "Fill in by hand" }).click();
  await expect(box(page, "Job title")).toBeVisible();
  await expect(page.getByRole("region", { name: "Recruta draft" })).toHaveCount(0);
});

// Calls Claude for real (about USD 0.03). Run with E2E_AI=1.
test("draft a brief from a pasted description, check it, and create the job", async ({ page }, testInfo) => {
  test.skip(!process.env.E2E_AI, "Set E2E_AI=1 to run tests that call Claude");
  test.skip(testInfo.project.name !== "desktop-1280", "Runs once");
  test.setTimeout(120_000);
  const client = `E2E brief ${Date.now()}`;

  try {
    await page.goto("/clients/new");
    await box(page, "Company name").fill(client);
    await page.getByRole("group", { name: "Contact 1" }).getByRole("textbox", { name: "Name", exact: true }).fill("Test Contact");
    await page.getByRole("button", { name: "Add client" }).click();
    await page.getByRole("link", { name: "New job" }).click();

    await box(page, "Job description").fill(readFileSync("e2e/fixtures/jd-payroll.txt", "utf8"));
    await page.getByRole("button", { name: "Draft the brief" }).click();
    await expect(page.getByRole("status")).toContainText("Reading the job description");

    const draft = page.getByRole("region", { name: "Recruta draft" });
    await expect(draft).toBeVisible({ timeout: 90_000 });
    await expect(draft).toContainText("Recruta draft · from pasted text");
    await expectNoAxeViolations(page);

    // The draft fills the form; the recruiter still chooses.
    await expect(box(page, "Job title")).toHaveValue(/Payroll/i);
    await expect(box(page, "Location")).toHaveValue(/Nairobi/);
    await expect(page.getByRole("combobox", { name: "Work mode" })).toHaveValue("hybrid");
    await expect(box(page, "Must-haves")).toHaveValue(/CPA-K/);
    await expect(box(page, "Nice-to-haves")).toHaveValue(/retail|CIPD/i);
    await expect(box(page, "Application deadline")).toHaveValue("2027-01-15");
    // No salary in the description: left empty and asked about, never guessed.
    await expect(box(page, "Salary from")).toHaveValue("");
    await expect(box(page, "Questions for the client")).toHaveValue(/salary/i);
    await expect(page.getByRole("combobox", { name: "Client" }).locator("option:checked")).toHaveText(client);

    await page.getByRole("button", { name: "Create job" }).click();
    await expect(page).toHaveURL(/\/pipeline$/);
    await page.getByRole("navigation", { name: "Job sections" }).getByRole("link", { name: "Brief" }).click();
    await expect(page.getByRole("region", { name: "Approved Recruta draft" })).toContainText(/Approved by you · \d{1,2} \w{3} \d{4}, \d{2}:\d{2}/);
    await expect(page.getByRole("region", { name: "Questions for the client" })).toContainText(/salary/i);
  } finally {
    await deleteTestClients([client]);
  }
});

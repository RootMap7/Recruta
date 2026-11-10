import { expect, test, type Page } from "@playwright/test";
import { deleteTestClients, insertTestAds } from "./db";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

const box = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });

/** A client and a hand-written job; returns the job id. */
async function createJob(page: Page, client: string) {
  await page.goto("/clients/new");
  await box(page, "Company name").fill(client);
  await page.getByRole("group", { name: "Contact 1" }).getByRole("textbox", { name: "Name", exact: true }).fill("Test Contact");
  await page.getByRole("button", { name: "Add client" }).click();
  await page.getByRole("link", { name: "New job" }).click();
  await page.getByRole("button", { name: "Fill in by hand" }).click();
  await box(page, "Job title").fill("Ads Test Role");
  await page.getByRole("button", { name: "Create job" }).click();
  await expect(page).toHaveURL(/\/pipeline$/);
  return page.url().match(/\/jobs\/([0-9a-f-]{36})\//)![1];
}

test("the stream endpoint refuses signed-out requests", async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: test.info().project.use.baseURL, storageState: { cookies: [], origins: [] } });
  const res = await api.post("/api/jobs/00000000-0000-4000-8000-000000000003/ads", {
    data: { tone: "professional", includeSalary: false, confidential: false },
    maxRedirects: 0,
  });
  // The proxy redirects signed-out visitors to /login before the handler runs.
  expect([302, 303, 307, 401]).toContain(res.status());
  await api.dispose();
});

test("a job with no ads explains what will appear", async ({ page }, testInfo) => {
  const client = `E2E ads empty ${testInfo.project.name} ${Date.now()}`;
  try {
    const jobId = await createJob(page, client);
    await page.goto(`/jobs/${jobId}/ads`);
    await expect(page.getByRole("heading", { name: "Write the job ads" })).toBeVisible();
    await expect(page.getByText("No ads yet")).toBeVisible();
    await expect(page.getByText("The brief has no salary, so the ads won't mention pay.")).toBeVisible();
    await expect(page.getByRole("checkbox", { name: /Show the salary/ })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Write ads" })).toBeVisible();
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);
  } finally {
    await deleteTestClients([client]);
  }
});

test("edit, approve and copy ads", async ({ page, context }, testInfo) => {
  const client = `E2E ads ${testInfo.project.name} ${Date.now()}`;
  try {
    const jobId = await createJob(page, client);
    // Inserted straight into the database (no Claude call), before the tab is first loaded and cached.
    await insertTestAds(jobId, "We're hiring! ".repeat(45).trim());
    await page.goto(`/jobs/${jobId}/ads`);

    const linkedin = page.getByRole("region", { name: "LinkedIn post" });
    const social = page.getByRole("region", { name: "Short social post" });
    await expect(linkedin).toContainText("Recruta draft");
    await expect(page.getByRole("button", { name: "Write new versions" })).toBeVisible();
    await expectNoAxeViolations(page);

    // Over 600 characters: can't be approved until it's shortened.
    await expect(social.getByText(/Over by \d+: shorten it to approve/)).toBeVisible();
    await expect(social.getByRole("button", { name: "Approve" })).toBeDisabled();
    await social.getByRole("textbox").fill("We're hiring: Ads Test Role in Nairobi. Apply now. #Hiring #NairobiJobs");
    await expect(social.getByText(/^\d+ of 600 characters/)).toBeVisible();
    await social.getByRole("button", { name: "Approve" }).click();
    await expect(social).toContainText(/Approved by you · \d{1,2} \w{3} \d{4}, \d{2}:\d{2}/);

    // Copy only after approval.
    await expect(linkedin.getByRole("button", { name: "Copy ad" })).toHaveCount(0);
    await linkedin.getByRole("button", { name: "Approve" }).click();
    await expect(linkedin).toContainText("Approved by you");
    if (testInfo.project.name === "desktop-1280") {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await linkedin.getByRole("button", { name: "Copy ad" }).click();
      await expect(linkedin.getByRole("button", { name: "Copied" })).toBeVisible();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("We're hiring: Ads Test Role");
    }

    // Editing an approved ad: save before copying the new text.
    await linkedin.getByRole("textbox").fill("We're hiring: Ads Test Role, edited");
    await expect(linkedin.getByRole("button", { name: "Copy ad" })).toBeDisabled();
    await linkedin.getByRole("button", { name: "Save edits" }).click();
    await expect(linkedin.getByRole("button", { name: "Save edits" })).toHaveCount(0);
    await expect(linkedin.getByRole("button", { name: "Copy ad" })).toBeEnabled();

    // It all persists, and the older version is kept.
    await page.reload();
    await expect(linkedin.getByRole("textbox")).toHaveValue("We're hiring: Ads Test Role, edited");
    await expect(social).toContainText("Approved by you");
    await page.getByText("Earlier versions (1)").click();
    await expect(page.getByText("Old LinkedIn version")).toBeVisible();
    await expectNoSidewaysScroll(page);
  } finally {
    await deleteTestClients([client]);
  }
});

// Calls Claude for real (a few US cents). Run with E2E_AI=1.
test("write ads with Recruta, streamed into the page", async ({ page }, testInfo) => {
  test.skip(!process.env.E2E_AI, "Set E2E_AI=1 to run tests that call Claude");
  test.skip(testInfo.project.name !== "desktop-1280", "Runs once");
  test.setTimeout(120_000);
  const client = `E2E ads ai ${Date.now()}`;
  try {
    const jobId = await createJob(page, client);
    await page.goto(`/jobs/${jobId}/ads`);
    await page.getByRole("button", { name: "Write ads" }).click();
    await expect(page.getByRole("button", { name: "Writing…" })).toBeVisible();
    const linkedin = page.getByRole("region", { name: "LinkedIn post" });
    await expect(linkedin).toContainText(/hiring/i, { timeout: 60_000 });
    await expect(linkedin.getByRole("button", { name: "Approve" })).toBeVisible({ timeout: 90_000 });
    const social = page.getByRole("region", { name: "Short social post" }).getByRole("textbox");
    expect((await social.inputValue()).length).toBeLessThanOrEqual(600);
    await expect(social).toHaveValue(/#Hiring/);
    await expect(social).toHaveValue(/\/apply\//);
  } finally {
    await deleteTestClients([client]);
  }
});

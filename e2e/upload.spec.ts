import { expect, test, type Page } from "@playwright/test";
import { makeBlankPdf, makeDocx, makePdf } from "../test/fixtures/make-cv";
import { deleteTestCandidates, deleteTestClients } from "./db";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

const box = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });

async function createClient(page: Page, client: string) {
  await page.goto("/clients/new");
  await box(page, "Company name").fill(client);
  await page.getByRole("group", { name: "Contact 1" }).getByRole("textbox", { name: "Name", exact: true }).fill("Test Contact");
  await page.getByRole("button", { name: "Add client" }).click();
  await expect(page.getByRole("heading", { level: 1, name: client })).toBeVisible({ timeout: 15_000 });
  return page.url();
}

/** A hand-written job for the client whose page is at clientUrl. */
async function createJob(page: Page, clientUrl: string) {
  await page.goto(clientUrl);
  await page.getByRole("link", { name: "New job" }).click();
  await page.getByRole("button", { name: "Fill in by hand" }).click();
  await box(page, "Job title").fill("Upload Test Role");
  await page.getByRole("button", { name: "Create job" }).click();
  await expect(page).toHaveURL(/\/pipeline$/);
  return page.url().match(/\/jobs\/([0-9a-f-]{36})\//)![1];
}

test("upload a batch of CVs: added, matched, a scan and a fake", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const run = `${Date.now()}${testInfo.workerIndex}`;
  // Unique contact details per run, so tests never collide with each other or with real candidates.
  const phone = (n: number) => `07${run.slice(-7)}${n}`.slice(0, 10);
  const client = `E2E upload ${testInfo.project.name} ${run}`;
  const jobIds: string[] = [];

  try {
    const clientUrl = await createClient(page, client);
    jobIds.push(await createJob(page, clientUrl));
    const jobId = jobIds[0];
    await expect(page.getByRole("heading", { name: "No candidates yet" })).toBeVisible();
    await page.getByRole("link", { name: "Upload CVs" }).click();
    await expect(page).toHaveURL(/\/upload$/);
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);

    const ann = await makePdf(["ANN TESTER", `Email: e2e+ann${run}@example.com | Tel: ${phone(1)}`, "Accountant, Example Ltd"]);
    const ben = await makeDocx(["Ben Tester", `ben${run}@example.com`, phone(2)]);
    await page.locator('input[type="file"]').filter({ visible: true }).setInputFiles([
      { name: "Ann_Tester_CV.pdf", mimeType: "application/pdf", buffer: Buffer.from(ann) },
      { name: "ben-tester.docx", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", buffer: Buffer.from(ben) },
      { name: "Scanned_Person.pdf", mimeType: "application/pdf", buffer: Buffer.from(await makeBlankPdf()) },
      { name: "not-a-cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("just some text pretending to be a PDF") },
    ]);
    // The same person again, under another file name: matched, not added twice.
    await page.locator('input[type="file"]').filter({ visible: true }).setInputFiles([{ name: "Ann CV updated.pdf", mimeType: "application/pdf", buffer: Buffer.from(ann) }]);
    await expect(page.getByRole("heading", { name: "5 CVs" })).toBeVisible();

    // Consent first.
    await page.getByRole("button", { name: "Upload 5 CVs" }).click();
    await expect(page.getByText("Choose where these CVs came from")).toBeVisible();
    await expect(page.getByText("Choose how the candidates agreed to share their CVs")).toBeVisible();
    await page.getByRole("combobox", { name: "Where these CVs came from" }).selectOption("email");
    await page.getByRole("combobox", { name: "How candidates agreed" }).selectOption("email_reply");
    await page.getByRole("button", { name: "Upload 5 CVs" }).click();

    await expect(page.getByRole("link", { name: "Go to pipeline" })).toBeVisible({ timeout: 90_000 });
    const status = page.getByRole("status").filter({ hasText: "added" });
    await expect(status).toContainText("3 added");
    await expect(status).toContainText("1 already here");
    await expect(status).toContainText("1 not added");

    const rows = page.getByRole("listitem");
    await expect(rows.filter({ hasText: "Ann Tester" }).filter({ hasText: "Added" })).toHaveCount(1);
    await expect(rows.filter({ hasText: "Already in this job" })).toHaveCount(1);
    await expect(rows.filter({ hasText: "Ben Tester" })).toContainText("Added");
    await expect(rows.filter({ hasText: "Scanned Person" })).toContainText("probably a scan");
    await expect(rows.filter({ hasText: "not-a-cv.pdf" })).toContainText("isn't a PDF or Word document");
    await expectNoAxeViolations(page);

    await page.getByRole("link", { name: "Go to pipeline" }).click();
    await expect(page.getByRole("navigation", { name: "Job sections" }).getByRole("link", { name: /Pipeline/ })).toHaveText("Pipeline3");
    await expect(page).toHaveURL(/\/pipeline$/);
    const applied = page.getByRole("region", { name: "3 in applied" });
    for (const name of ["Ann Tester", "Ben Tester", "Scanned Person"]) await expect(applied.getByText(name, { exact: true })).toBeVisible();
    void jobId;

    // Ann applies to a second job: Recruta knows her already, so she's matched, not duplicated.
    jobIds.push(await createJob(page, clientUrl));
    await page.goto(`/jobs/${jobIds[1]}/upload`);
    await page.locator('input[type="file"]').filter({ visible: true }).setInputFiles([{ name: "ann.pdf", mimeType: "application/pdf", buffer: Buffer.from(ann) }]);
    await page.getByRole("combobox", { name: "Where these CVs came from" }).selectOption("whatsapp");
    await page.getByRole("combobox", { name: "How candidates agreed" }).selectOption("whatsapp_message");
    await page.getByRole("button", { name: "Upload 1 CV" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "Ann Tester" }).filter({ visible: true })).toContainText("Matched an existing candidate", { timeout: 60_000 });
  } finally {
    await deleteTestCandidates(jobIds);
    await deleteTestClients([client]);
  }
});

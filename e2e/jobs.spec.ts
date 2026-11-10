import { expect, test, type Page } from "@playwright/test";
import { deleteTestClients } from "./db";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);
const created: string[] = [];
test.afterAll(() => deleteTestClients(created));

const box = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });

async function createClient(page: Page, name: string) {
  await page.goto("/clients/new");
  await box(page, "Company name").fill(name);
  await page.getByRole("group", { name: "Contact 1" }).getByRole("textbox", { name: "Name", exact: true }).fill("Test Contact");
  await page.getByRole("button", { name: "Add client" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

test("the seed job opens on its pipeline, with candidates grouped by stage", async ({ page }) => {
  await page.goto("/jobs");
  await page.getByRole("link", { name: "Finance Manager" }).click();
  await expect(page).toHaveURL(/\/jobs\/[0-9a-f-]{36}\/pipeline$/);
  await expect(page.getByRole("heading", { level: 1, name: "Finance Manager" })).toBeVisible();

  const tabs = page.getByRole("navigation", { name: "Job sections" });
  await expect(tabs.getByRole("link")).toHaveText(["Pipeline5", "Brief", "Job ads", "Shortlist pack", "Placement"]);
  await expect(tabs.getByRole("link", { name: /Pipeline/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("Wanjiru Kamau")).toBeVisible();
  await expect(page.getByText("Not screened")).toHaveCount(5);
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  // Every tab renders, fits and passes axe.
  for (const [tab, heading] of [
    ["Brief", "Must-haves"],
    ["Job ads", "Write the job ads"],
    ["Shortlist pack", "No shortlist pack yet"],
    ["Placement", "No placement yet"],
  ] as const) {
    await tabs.getByRole("link", { name: tab }).click();
    await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
    await expect(tabs.getByRole("link", { name: tab })).toHaveAttribute("aria-current", "page");
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);
  }
});

test("the brief leads with the key facts", async ({ page }) => {
  await page.goto("/jobs/00000000-0000-4000-8000-000000000003");
  await expect(page).toHaveURL(/\/pipeline$/);
  await page.getByRole("navigation", { name: "Job sections" }).getByRole("link", { name: "Brief" }).click();
  const facts = page.getByRole("region", { name: "Key facts" });
  await expect(facts).toContainText("KES 350,000 – 450,000 a month");
  await expect(facts).toContainText("5+ years");
  await expect(facts).toContainText("4 Dec 2026");
  await expect(page.getByRole("region", { name: "Must-haves" }).getByRole("listitem")).toHaveCount(4);
});

test("create a job from a client, then edit its brief", async ({ page }, testInfo) => {
  const client = `E2E ${testInfo.project.name} ${Date.now()}`;
  created.push(client);
  await createClient(page, client);

  await page.getByRole("link", { name: "New job" }).click();
  await page.getByRole("button", { name: "Fill in by hand" }).click();
  await expect(page.getByRole("combobox", { name: "Client" })).toHaveValue(/[0-9a-f-]{36}/);
  await expect(page.getByRole("combobox", { name: "Client" }).locator("option:checked")).toHaveText(client);
  await expectNoAxeViolations(page);

  // Errors next to the fields.
  await box(page, "Salary from").fill("500,000");
  await box(page, "Salary to").fill("400,000");
  await page.getByRole("button", { name: "Create job" }).click();
  await expect(page.getByText("Enter the job title")).toBeVisible();
  await expect(box(page, "Job title")).toBeFocused();

  await box(page, "Job title").fill("Payroll Accountant");
  await page.getByRole("button", { name: "Create job" }).click();
  await expect(page.getByText("Make the highest salary at least the lowest")).toBeVisible();

  await box(page, "Salary to").fill("600,000");
  await box(page, "Location").fill("Mombasa");
  await page.getByRole("combobox", { name: "Work mode" }).selectOption("onsite");
  await box(page, "Must-haves").fill("- CPA-K\n- 3 years of payroll\n\n");
  await box(page, "Application deadline").fill("2026-12-20");
  await page.getByRole("button", { name: "Create job" }).click();

  // Lands on the new job's pipeline, empty.
  await expect(page).toHaveURL(/\/jobs\/[0-9a-f-]{36}\/pipeline$/);
  await expect(page.getByRole("heading", { level: 1, name: "Payroll Accountant" })).toBeVisible();
  await expect(page.getByText("Mombasa · On-site · Deadline 20 Dec 2026")).toBeVisible();
  await expect(page.getByRole("heading", { name: "No candidates yet" })).toBeVisible();

  // Edit the brief.
  await page.getByRole("link", { name: "Edit brief" }).click();
  await expect(box(page, "Must-haves")).toHaveValue("CPA-K\n3 years of payroll");
  await box(page, "Nice-to-haves").fill("Sage 300");
  await page.getByRole("checkbox", { name: /Confidential search/ }).check();
  await page.getByRole("button", { name: "Save brief" }).click();
  await expect(page).toHaveURL(/\/brief$/);
  await expect(page.getByRole("region", { name: "Nice-to-haves" })).toContainText("Sage 300");
  await expect(page.getByText(`${client} · Confidential search`)).toBeVisible();

  // It shows on the client and in the job list.
  await page.goto("/jobs");
  await expect(page.getByRole("listitem").filter({ hasText: "Payroll Accountant" }).first()).toContainText(`${client} (confidential)`);
});

test("an unknown job id shows page not found", async ({ page }) => {
  await page.goto("/jobs/00000000-0000-4000-8000-0000000000ff/pipeline");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

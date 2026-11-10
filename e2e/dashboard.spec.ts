import { expect, test } from "@playwright/test";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

// Relies on the seed (npm run db:seed): one open job, two interviews in the next few days,
// and a client call today. Events added here are named "E2E …" and removed after the run.

test("the dashboard leads with the figures, then the calendar and schedule", async ({ page }) => {
  await page.goto("/dashboard");
  const tiles = page.getByRole("region", { name: "Key figures" });
  await expect(tiles.getByText("Open roles")).toBeVisible();
  await expect(tiles.getByText("Interviews this week")).toBeVisible();
  await expect(tiles.getByText("Hires this month")).toBeVisible();
  await expect(tiles.getByText("Fees invoiced this year")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /^Good (morning|afternoon|evening)(, .+)?$/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Active jobs/ })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Mwangaza Distributors Ltd" }).getByRole("link", { name: "Open pipeline" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recently added" })).toBeVisible();

  // Today is selected, and the seeded client call is on it.
  await expect(page.locator('[aria-current="date"]')).toHaveAccessibleName(/today/);
  const schedule = page.getByRole("region", { name: /^Today/ });
  await expect(schedule.getByText("Call Amina about the Finance Manager shortlist")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
});

test("tick a reminder off, then back on", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "Shared seed data: runs once");
  await page.goto("/dashboard");
  const done = page.getByRole("checkbox", { name: "Call Amina about the Finance Manager shortlist: done" });
  // The tick is optimistic: wait for the server to confirm before reloading.
  const saved = () => page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/dashboard"));
  await Promise.all([saved(), done.check()]);
  await expect(page.getByText("Call Amina about the Finance Manager shortlist")).toHaveClass(/line-through/);
  await page.reload();
  await expect(done).toBeChecked();
  await Promise.all([saved(), done.uncheck()]);
  await page.reload();
  await expect(done).not.toBeChecked();
});

test("move through months and pick a day", async ({ page }) => {
  await page.goto("/dashboard");
  const title = page.getByRole("heading", { level: 2, name: /^\w+ \d{4}$/ });
  const thisMonth = await title.textContent();
  await page.getByRole("link", { name: /^Next month/ }).click();
  await expect(title).not.toHaveText(thisMonth ?? "");
  await expect(page).toHaveURL(/month=\d{4}-\d{2}&day=\d{4}-\d{2}-01/);
  await page.getByRole("link", { name: "Today" }).click();
  await expect(title).toHaveText(thisMonth ?? "");
});

test("add a client call and an interview to the schedule", async ({ page }, testInfo) => {
  const tag = `E2E ${testInfo.project.name} ${Date.now()}`;
  // Each screen size books its own time, since the runs share one database.
  const time = { "phone-375": "17:45", "tablet-768": "18:15", "desktop-1280": "18:45" }[testInfo.project.name] ?? "19:15";
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Add event" }).click();
  await expect(page.getByRole("heading", { name: "Add event" })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByRole("radio", { name: "Client call" }).check();
  await page.getByRole("button", { name: "Add to schedule" }).click();
  await expect(page.getByText("Say what this is, e.g. Call Amina about the shortlist")).toBeVisible();
  await page.getByRole("textbox", { name: "Title" }).fill(`${tag} call`);
  await page.getByLabel("Time").fill("15:30");
  await page.getByRole("button", { name: "Add to schedule" }).click();
  await expect(page).toHaveURL(/\/dashboard\?month=.*&day=/);
  await expect(page.getByText(`${tag} call`)).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: `${tag} call` })).toContainText("15:30");

  await page.getByRole("link", { name: "Add event" }).click();
  await page.getByRole("radio", { name: "Interview" }).check();
  await page.getByRole("button", { name: "Add to schedule" }).click();
  await expect(page.getByText("Choose the candidate to interview")).toBeVisible();
  // The picker searches as you type; Enter picks the highlighted match.
  const picker = page.getByRole("combobox", { name: "Candidate" });
  await picker.fill("zzz-nobody");
  await expect(page.getByText('No candidates on open jobs match "zzz-nobody".')).toBeVisible();
  await picker.fill("grace");
  await expect(page.getByRole("option", { name: /Grace Muthoni/ })).toBeVisible();
  await expect(page.getByRole("listbox", { name: "Candidates" }).getByRole("option")).toHaveCount(1);
  await picker.press("Enter");
  await expect(page.getByRole("button", { name: "Change candidate, Grace Muthoni chosen" })).toBeVisible();
  await page.getByLabel("Time").fill(time);
  await page.getByRole("textbox", { name: "Notes (optional)" }).fill(`${tag} interview`);
  await page.getByRole("button", { name: "Add to schedule" }).click();
  const item = page.getByRole("listitem").filter({ hasText: "Grace Muthoni" }).filter({ hasText: time });
  await expect(item).toBeVisible();
  await expect(item).toContainText("Interview");
  await expect(item).toContainText("Video · Finance Manager");
});

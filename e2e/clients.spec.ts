import { expect, test, type Page } from "@playwright/test";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

// These tests write to the real database. Every client they create is named "E2E …" and deleted at the end.

// Next keeps recent pages in the DOM, hidden, so find fields by role: roles skip hidden elements.
const box = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });
const contact = (page: Page, n: number, field: string) =>
  page.getByRole("group", { name: `Contact ${n}` }).getByRole("textbox", { name: field, exact: true });

async function fillNewClient(page: Page, name: string) {
  await page.goto("/clients/new");
  await box(page, "Company name").fill(name);
  await box(page, "Industry").fill("Logistics");
  await box(page, "Location").fill("Nairobi");
  await box(page, "Fee percentage").fill("12.5");
  await contact(page, 1, "Name").fill("Juma Otieno");
  await contact(page, 1, "Role").fill("HR Manager");
  await contact(page, 1, "Email").fill("Juma@Example.com");
  await contact(page, 1, "Phone").fill("0700 000 099");
}

test("the new client form says what to fix, next to each field", async ({ page }) => {
  await page.goto("/clients/new");
  await expect(box(page, "Company name")).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await contact(page, 1, "Email").fill("amina@");
  await contact(page, 1, "Phone").fill("12");
  await page.getByRole("button", { name: "Add client" }).click();

  await expect(page.getByText("Enter the company name")).toBeVisible();
  await expect(box(page, "Company name")).toBeFocused();
  await expect(page.getByText("Enter the contact's name")).toBeVisible();
  await expect(page.getByText("Enter a full email address, like amina@company.co.ke")).toBeVisible();
  await expect(page.getByText("Enter a number like 0712 345 678 or +254 712 345 678")).toBeVisible();
  await expect(page).toHaveURL(/\/clients\/new$/);
});

test("add, edit and delete a client", async ({ page }, testInfo) => {
  const name = `E2E ${testInfo.project.name} ${Date.now()}`;

  // Add, with a second contact that is then removed.
  await fillNewClient(page, name);
  await page.getByRole("button", { name: "Add contact" }).click();
  await contact(page, 2, "Name").fill("To be removed");
  await page.getByRole("button", { name: "Remove contact 2" }).click();
  await expect(page.getByRole("group", { name: "Contact 2" })).toHaveCount(0);
  await page.getByRole("button", { name: "Add client" }).click();

  // Lands on the client, summary first.
  await expect(page).toHaveURL(/\/clients\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByText("12.5% of annual salary")).toBeVisible();
  // Returning to the new-client page shows an empty form, not the draft just saved.
  await page.goBack();
  await expect(box(page, "Company name")).toHaveValue("");
  await page.goForward();
  await expect(page.getByText("30 days")).toBeVisible();
  await expect(page.getByRole("link", { name: "juma@example.com" })).toHaveAttribute("href", "mailto:juma@example.com");
  await expect(page.getByRole("link", { name: "+254 700 000 099" })).toHaveAttribute("href", "tel:+254700000099");
  await expect(page.getByText("To be removed")).toHaveCount(0);
  await expectNoAxeViolations(page);

  // Edit: switch to a fixed USD fee.
  await page.getByRole("link", { name: "Edit client" }).click();
  await expect(box(page, "Company name")).toHaveValue(name);
  await expect(contact(page, 1, "Phone")).toHaveValue("+254 700 000 099");
  await page.getByRole("radio", { name: "Fixed fee" }).check();
  await page.getByRole("combobox", { name: "Currency" }).selectOption("USD");
  await box(page, "Fixed fee").fill("3,200");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("USD 3,200 fixed fee")).toBeVisible();

  // It shows in the list and links back.
  await page.goto("/clients");
  await page.getByRole("link", { name }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  // Delete, confirmed in place.
  await page.getByRole("button", { name: "Delete client" }).click();
  await expect(page.getByText(`Delete ${name} and its contacts? This can't be undone.`)).toBeVisible();
  await page.getByRole("button", { name: "Keep client" }).click();
  await page.getByRole("button", { name: "Delete client" }).click();
  await page.getByRole("button", { name: "Delete client" }).click();
  await expect(page).toHaveURL(/\/clients$/);
  await expect(page.getByRole("link", { name })).toHaveCount(0);
});

test("a client with jobs can't be deleted", async ({ page }) => {
  await page.goto("/clients");
  await page.getByRole("link", { name: "Mwangaza Distributors Ltd" }).click();
  await expect(page.getByText("Clients with jobs can't be deleted")).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete client" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Jobs" })).toBeVisible();
  await expect(page.getByText("Finance Manager")).toBeVisible();
});

test("an unknown client id shows page not found", async ({ page }) => {
  await page.goto("/clients/00000000-0000-4000-8000-0000000000ff");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.goto("/clients/not-a-uuid");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

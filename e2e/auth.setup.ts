import { expect, test as setup } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { AUTH_FILE } from "../playwright.config";
import { hasCredentials } from "./helpers";

setup("sign in once and save the session", async ({ page }) => {
  mkdirSync(dirname(AUTH_FILE), { recursive: true });
  if (!hasCredentials) {
    // Signed-in tests skip themselves; leave an empty session so the projects still start.
    writeFileSync(AUTH_FILE, JSON.stringify({ cookies: [], origins: [] }));
    return;
  }
  await page.goto("/login");
  await page.getByLabel("Email").fill(process.env.E2E_EMAIL ?? "");
  await page.getByLabel("Password").fill(process.env.E2E_PASSWORD ?? "");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.context().storageState({ path: AUTH_FILE });
});

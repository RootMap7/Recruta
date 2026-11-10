import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const hasCredentials = Boolean(process.env.E2E_EMAIL && process.env.E2E_PASSWORD);
export const NO_CREDENTIALS = "Add E2E_EMAIL and E2E_PASSWORD to .env.local to run signed-in tests";

export async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

export async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

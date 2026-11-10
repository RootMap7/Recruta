import { expect, test } from "@playwright/test";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

test.beforeEach(async ({ page }) => {
  await page.goto("/design");
  await expect(page.getByRole("heading", { level: 1, name: "Recruta components" })).toBeVisible();
});

test("never scrolls the page sideways", async ({ page }) => {
  await expectNoSidewaysScroll(page);
});

test("has no axe violations (WCAG 2.2 AA)", async ({ page }) => {
  await expectNoAxeViolations(page);
});

test("loads the display font", async ({ page }) => {
  const family = await page.getByRole("heading", { level: 1 }).evaluate((el) => getComputedStyle(el).fontFamily);
  expect(family).toMatch(/Schibsted/i);
  expect(await page.evaluate(() => document.fonts.check("600 28px 'Schibsted Grotesk'"))).toBe(true);
});

test("tabs work from the keyboard with a visible 2px focus ring", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard check runs on tablet and desktop");
  const pipeline = page.getByRole("tab", { name: /Pipeline/ });
  await pipeline.focus();
  await page.keyboard.press("ArrowRight");
  const brief = page.getByRole("tab", { name: "Brief" });
  await expect(brief).toBeFocused();
  await expect(brief).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toHaveText(/extracted from the client/);

  // Arrive by Tab so :focus-visible applies, then check the ring.
  await page.getByRole("link", { name: "Figma library" }).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const ring = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement as Element);
    return { style: s.outlineStyle, width: s.outlineWidth };
  });
  expect(ring).toEqual({ style: "solid", width: "2px" });
});

test("controls meet the minimum target size", async ({ page, isMobile }) => {
  const button = page.getByRole("button", { name: "Copy ad" });
  await button.scrollIntoViewIfNeeded();
  const box = await button.boundingBox();
  if (!box) throw new Error("Copy ad button not rendered");

  if (isMobile) {
    // Small buttons keep their drawn size on phones, but the tap area reaches 44px.
    const hit = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.textContent,
      { x: box.x + box.width / 2, y: box.y - 7 },
    );
    expect(hit).toBe("Copy ad");
    const primary = await page.getByRole("button", { name: "New job" }).boundingBox();
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    expect(primary?.height).toBe(44);
    const fontSize = await page.getByLabel("Job title").evaluate((el) => getComputedStyle(el).fontSize);
    expect(fontSize).toBe("16px");
  } else {
    expect(box.height).toBe(28);
    // 6px above the drawn edge still hits the button: 28 + 6 + 6 = 40.
    const hit = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.textContent,
      { x: box.x + box.width / 2, y: box.y - 5 },
    );
    expect(hit).toBe("Copy ad");
  }
});

test("respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const duration = await page
    .getByRole("tab", { name: "Brief" })
    .evaluate((el) => getComputedStyle(el, "::after").transitionDuration);
  expect(parseFloat(duration)).toBeLessThan(0.01);
});

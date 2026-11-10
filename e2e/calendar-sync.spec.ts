import { expect, test } from "@playwright/test";
import { hasCalendarFeed } from "./db";
import { NO_CREDENTIALS, expectNoAxeViolations, expectNoSidewaysScroll, hasCredentials } from "./helpers";

test.skip(!hasCredentials, NO_CREDENTIALS);

test("calendar sync: create a link, subscribe, hide names, replace and turn off", async ({ page, playwright }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "One calendar link at a time: runs once");
  test.skip(await hasCalendarFeed(), "A real calendar link exists; this test would replace it");
  // A calendar app: no cookies, no sign-in.
  const calendarApp = await playwright.request.newContext({ storageState: { cookies: [], origins: [] } });

  try {
    await page.goto("/settings");
    const section = page.getByRole("region", { name: "Calendar sync" });
    await expect(section).toContainText("Google Calendar, Apple Calendar or Outlook");
    await expectNoAxeViolations(page);

    await section.getByRole("button", { name: "Create calendar link" }).click();
    const linkBox = section.getByRole("textbox", { name: "Calendar link" });
    await expect(linkBox).toHaveValue(/\/api\/calendar\/[A-Za-z0-9_-]{43}\.ics$/);
    const link = await linkBox.inputValue();
    await expect(section.getByRole("link", { name: "Add to Google Calendar" })).toHaveAttribute("href", /^https:\/\/calendar\.google\.com\/calendar\/r\?cid=webcal%3A%2F%2F/);
    await expect(section.getByRole("link", { name: "Add to Apple Calendar" })).toHaveAttribute("href", /^webcal:\/\//);
    await expect(section).toContainText("can't reach Recruta while it runs on this computer");
    await expectNoSidewaysScroll(page);

    // The feed, as a calendar app sees it.
    const feed = await calendarApp.get(link);
    expect(feed.status()).toBe(200);
    expect(feed.headers()["content-type"]).toContain("text/calendar");
    const ics = await feed.text();
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("SUMMARY:Interview: Wanjiru Kamau");
    expect(ics).toContain("SUMMARY:Applications close: Finance Manager");
    expect(ics).toContain("SUMMARY:Call Amina about the Finance Manager shortlist");

    // Names off: interviews show the job only, with no notes.
    await section.getByRole("checkbox", { name: /Show candidates' names/ }).uncheck();
    await expect(section).toContainText("with no names or notes");
    await expect.poll(async () => (await (await calendarApp.get(link)).text()).includes("Wanjiru")).toBe(false);
    expect(await (await calendarApp.get(link)).text()).toContain("SUMMARY:Interview · Finance Manager");

    // Signed back in later: the link isn't shown again, only that sync is on.
    await page.reload();
    await expect(section).toContainText(/Sync is on\. Link created .*Last checked by your calendar/);
    await expect(section.getByRole("textbox", { name: "Calendar link" })).toHaveCount(0);

    // A new link: the old one stops working.
    await section.getByRole("button", { name: "Create a new link" }).click();
    await expect(section).toContainText("The current one stops working");
    await section.getByRole("button", { name: "Create new link" }).click();
    const newLink = await section.getByRole("textbox", { name: "Calendar link" }).inputValue();
    expect(newLink).not.toBe(link);
    expect((await calendarApp.get(link)).status()).toBe(404);
    expect((await calendarApp.get(newLink)).status()).toBe(200);

    // Off: the link is dead.
    await section.getByRole("button", { name: "Turn off sync" }).click();
    await section.getByRole("button", { name: "Turn off sync" }).click();
    await expect(section.getByRole("button", { name: "Create calendar link" })).toBeVisible();
    expect((await calendarApp.get(newLink)).status()).toBe(404);
    // A made-up token gets the same plain 404.
    expect((await calendarApp.get("/api/calendar/" + "x".repeat(43) + ".ics")).status()).toBe(404);
  } finally {
    await calendarApp.dispose();
  }
});

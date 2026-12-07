import { blockingViolations, COLOR_SCHEMES } from "@packages/test/a11y";
import { showColorScheme } from "./color-scheme";
import { expect, test } from "./csp";
import { LEA, MAXIMILIEN, PAST_EVENTS, REVIEW_EVENT, serveFamily } from "./events-fixtures";
import { STORAGE_STATE } from "./playwright.config";

test.describe("history on a phone", () => {
  test.use({ storageState: STORAGE_STATE, viewport: { width: 390, height: 844 } });

  for (const colorScheme of COLOR_SCHEMES) {
    test(`100 past events, two children (${colorScheme})`, async ({ page }) => {
      await showColorScheme(page, colorScheme);
      const requests = await serveFamily(page, {
        children: [LEA, MAXIMILIEN],
        events: PAST_EVENTS,
      });
      await page.goto("/?tab=history");

      await expect(
        page.getByRole("link", { name: new RegExp(REVIEW_EVENT.title.slice(0, 30)) }),
      ).toBeVisible();
      expect(await page.locator("main li").count()).toBeLessThan(PAST_EVENTS.length);
      expect(requests.map((request) => new URL(request.url()).searchParams.get("scope"))).toContain(
        "history",
      );
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      expect(await blockingViolations(page)).toEqual([]);
    });

    test(`empty history (${colorScheme})`, async ({ page }) => {
      await showColorScheme(page, colorScheme);
      await serveFamily(page, { children: [LEA], events: [] });
      await page.goto("/?tab=history");

      await expect(page.getByText("Les échéances passées viendront se ranger ici.")).toBeVisible();
      expect(await blockingViolations(page)).toEqual([]);
    });
  }
});

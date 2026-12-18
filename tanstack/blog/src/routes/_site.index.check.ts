import { check, expect } from "@valbuild/checks";

/*
 * Checks: open the site's pages in a real browser before a publish, and say
 * whether they still work. `npx val check` runs them against the dev server;
 * on a site Val hosts they also run in Val's browsers. They assert what the
 * code puts on the page -- a heading, the menu -- never text an editor
 * changes. See @valbuild/checks.
 */

check("front page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

/*
 * The front page throws nothing in the browser: an uncaught error or a
 * hydration mismatch would leave it looking fine on the server and broken in
 * the tab.
 */
check(
  "front page runs without console errors",
  { failOnConsole: true },
  async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  },
);

/* The blog lists its posts, and a post opens from the list. */
check("a blog post opens from the list", async ({ page }) => {
  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.locator('main a[href^="/blog/"]').first().click();
  await expect(page).toHaveURL(/\/blog\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

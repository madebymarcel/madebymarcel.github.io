import { expect, test } from '@playwright/test';

const routes = [
  ['/', 'Made by Marcel'],
  ['/#about', 'Made by Marcel'],
  ['/#experience', 'Made by Marcel'],
  ['/#contact', 'Made by Marcel'],
  ['/about/', 'Made by Marcel'],
  ['/experience/', 'Made by Marcel'],
  ['/contact/', 'Made by Marcel'],
  ['/404/', 'Page not found'],
];

test('all prerendered routes load directly without browser errors', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const [path, heading] of routes) {
    await test.step(path, async () => {
      const response = await page.goto(path, { waitUntil: 'commit' });
      if (response) expect(response.ok()).toBe(true);
      else expect(path).toContain('#');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      if (['/about/', '/experience/', '/contact/'].includes(path)) {
        await expect(page).toHaveURL(new RegExp(`/#${path.split('/')[1]}$`));
      }
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page).toHaveTitle(/Made by Marcel/);
      const overflow = await page.evaluate(
        () =>
          globalThis.document.documentElement.scrollWidth -
          globalThis.document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }
});

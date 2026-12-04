import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('follows the OS color scheme until manually overridden', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#15141b');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f8f7f4');
});

test('theme bookmark stays reachable on small screens and short viewports', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#about');
  const control = page.getByRole('switch', { name: 'Dark mode' });
  await expect(control).toBeInViewport();
  const bounds = await control.boundingBox();
  expect(bounds.width).toBeGreaterThanOrEqual(44);
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  await page.setViewportSize({ width: 390, height: 260 });
  await control.scrollIntoViewIfNeeded();
  await expect(control).toBeInViewport();
  await control.click();
  await expect(control).toHaveAttribute('aria-checked', 'true');
  await expect(control.locator('.theme-sun')).toBeVisible();
});

test('manual choice survives reload and ignores later OS changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  await page.getByRole('switch', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => globalThis.localStorage.getItem('madebymarcel-theme'))).toBe(
    'light',
  );
});

test('the head bootstrap chooses the theme even when Angular scripts fail to load', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.route(/\.js(?:\?|$)/, (route) => route.abort());

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#15141b');
});

test('theme switch has a stable name and works with the keyboard', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/#about');
  const control = page.getByRole('switch', { name: 'Dark mode' });
  await expect(control).toBeVisible();
  await expect(control).toHaveAttribute('aria-checked', 'false');
  await page.keyboard.press('Tab');
  await control.focus();
  await expect(control).toBeFocused();
  await expect(control).toHaveCSS('outline-style', 'solid');
  await expect(control).toHaveCSS('outline-width', '3px');
  await control.press('Space');
  await expect(control).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(control).toBeFocused();
  await control.press('Enter');
  await expect(control).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(control).toBeFocused();
});

import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('follows the OS color scheme until manually overridden', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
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
});

test(
  'the head bootstrap chooses the theme even when Angular scripts fail to load',
  { tag: '@extended' },
  async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.route(/\.js(?:\?|$)/, (route) => route.abort());

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  },
);

test('theme switch has a stable name and works with the keyboard', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  const control = page.getByRole('switch', { name: 'Dark mode' });
  await expect(control).toBeVisible();
  await expect(control).toHaveAttribute('aria-checked', 'false');
  const text = page.locator('article li').first();
  const color = () => text.evaluate((element) => globalThis.getComputedStyle(element).color);
  const initial = await color();
  for (
    let i = 0;
    i < 8 && !(await control.evaluate((el) => el === globalThis.document.activeElement));
    i++
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(control).toBeFocused();
  await control.press('Space');
  await expect(control).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(control).toBeFocused();
  await expect.poll(color).not.toBe(initial);
  await control.press('Enter');
  await expect(control).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(control).toBeFocused();
  await expect.poll(color).toBe(initial);
});

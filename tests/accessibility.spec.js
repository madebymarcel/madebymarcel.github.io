import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const route of ['/', '/about/', '/experience/', '/contact/']) {
  test(`route ${route} has no detectable WCAG A/AA violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test('dark theme has no detectable WCAG A/AA violations', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toHaveCSS('opacity', '1');
  }

  const themeToggle = page.getByRole('switch', { name: 'Dark mode' });
  await themeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(themeToggle).toHaveAttribute('aria-checked', 'true');

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});

for (const colorScheme of ['light', 'dark']) {
  test(`accent link remains accessible in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/this-page-is-not-here');
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
    const link = page.getByRole('link', { name: 'Return home' });
    const accent = colorScheme === 'light' ? 'rgb(160, 77, 36)' : 'rgb(242, 169, 120)';
    await expect(link).toHaveCSS('color', accent);
    await page.keyboard.press('Tab');
    await link.focus();
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS('outline-color', accent);
    await expect(link).toHaveCSS('outline-style', 'solid');
    await expect(link).toHaveCSS('outline-width', '3px');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

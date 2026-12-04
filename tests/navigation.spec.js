import { expect, test } from '@playwright/test';

test('primary navigation works and supports browser history', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();

  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'About' })
    .click();
  const heading = page.getByRole('heading', { name: 'About' });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Made by Marcel' })).toBeVisible();
  await page.goForward();
  await expect(heading).toBeVisible();
});

test('mobile menu opens and Escape restores focus', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile browser only');
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await menu.click();
  const drawer = page.getByRole('dialog', { name: 'Menu' });
  await expect(drawer).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(page.locator('.site-content')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(menu).toBeFocused();
  await expect(page.locator('.site-content')).not.toHaveAttribute('inert');
});

test('desktop navigation is visible without a menu toggle', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop browser only');
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
});

test('skip link moves keyboard focus to the main content', async ({ page }) => {
  await page.goto('/about/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await expect(page).toHaveURL(/\/about\/?$/);
});

test('unknown direct URL displays a helpful 404 page', async ({ page }) => {
  await page.goto('/this-page-is-not-here');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
});

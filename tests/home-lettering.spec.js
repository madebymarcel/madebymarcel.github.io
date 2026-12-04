import { expect, test } from '@playwright/test';

test('home shows one complete wordmark with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Made by Marcel' })).toBeVisible();
  await expect(page.getByText('Front-end developer', { exact: true })).toBeVisible();
  await expect(page.getByText('UX enthusiast', { exact: true })).toBeVisible();
  await expect(page.locator('.wordmark-diamond')).toBeVisible();
  await expect(page.locator('.wordmark-drawing')).toHaveCount(1);

  const letters = page.locator('.wordmark-drawing path');
  await expect(letters).toHaveCount(6);
  for (const letter of await letters.all()) {
    await expect(letter).toHaveCSS('animation-name', 'none');
    await expect(letter).toHaveCSS('stroke-dashoffset', '0px');
    await expect(letter).toHaveCSS('fill-opacity', '1');
    await expect(letter).toHaveCSS('fill', 'rgb(0, 0, 0)');
  }

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(letters.first()).toHaveCSS('fill', 'rgb(255, 255, 255)');
});

test('returning to home starts the wordmark animation again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/about/');
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();

  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Home', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Made by Marcel' })).toBeVisible();
  const drawing = page.locator('.wordmark-drawing');
  await expect(drawing).toHaveCount(1);
  expect(
    await drawing.evaluate((element) => element.getAnimations({ subtree: true }).length),
  ).toBeGreaterThan(0);
  await expect(drawing.locator('path').last()).toHaveCSS('fill-opacity', '1');
});

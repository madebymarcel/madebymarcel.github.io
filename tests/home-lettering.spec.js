import { expect, test } from '@playwright/test';

test('home shows three static lettering examples with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Made by Marcel' })).toBeVisible();

  for (const title of ['Outline drawing', 'Draw and fill', 'Handwriting']) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }

  const drawings = page.getByRole('img', { name: 'Marcel', exact: true });
  await expect(drawings).toHaveCount(3);
  const strokes = page.locator('.drawing path');
  await expect(strokes).toHaveCount(18);

  for (const stroke of await strokes.all()) {
    await expect(stroke).toHaveCSS('animation-name', 'none');
    await expect(stroke).toHaveCSS('stroke-dashoffset', '0px');
  }
  await expect(page.locator('.drawing--fill path').first()).toHaveCSS('fill-opacity', '1');
});

test('returning to home starts the lettering animations again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/about/');
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();

  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Home', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Made by Marcel' })).toBeVisible();
  const drawings = page.locator('.drawing');
  await expect(drawings).toHaveCount(3);
  expect(
    await drawings.evaluateAll((elements) =>
      elements.every((element) => element.getAnimations({ subtree: true }).length > 0),
    ),
  ).toBe(true);
});

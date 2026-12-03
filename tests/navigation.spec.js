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

for (const colorScheme of ['light', 'dark']) {
  test(`glass drawer overlays stationary content in ${colorScheme} mode`, async ({ page }) => {
    // Desktop Chromium also exercises the classic scrollbar gutter at this width.
    await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const header = page.locator('header');
    const main = page.locator('main');
    const footer = page.locator('footer');
    const headerBefore = await header.boundingBox();
    const mainBefore = await main.boundingBox();
    const footerBefore = await footer.boundingBox();

    await page.getByRole('button', { name: 'Menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu' });
    await expect(drawer).toHaveCSS('opacity', '1');
    await expect(drawer).toHaveCSS('border-radius', '24px');
    const bounds = await drawer.boundingBox();
    const inset = Number.parseFloat(
      await drawer.evaluate((element) => globalThis.getComputedStyle(element).right),
    );
    expect(inset).toBeGreaterThan(0);
    expect(bounds.y).toBeCloseTo(headerBefore.y + headerBefore.height + inset, 0);
    expect(bounds.y + bounds.height).toBeCloseTo(844 - inset, 0);
    // Fixed positioning respects the available layout width, not the scrollbar gutter.
    expect(bounds.x + bounds.width).toBeCloseTo(headerBefore.x + headerBefore.width - inset, 0);
    expect(await header.boundingBox()).toEqual(headerBefore);
    expect(await main.boundingBox()).toEqual(mainBefore);
    expect(await footer.boundingBox()).toEqual(footerBefore);

    const glass = await drawer.evaluate((element) => {
      const style = globalThis.getComputedStyle(element);
      const supportsGlass =
        globalThis.CSS.supports('backdrop-filter', 'blur(1px)') ||
        globalThis.CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
      return {
        supportsGlass,
        filter:
          style.getPropertyValue('backdrop-filter') ||
          style.getPropertyValue('-webkit-backdrop-filter'),
        background: style.backgroundImage,
      };
    });
    if (glass.supportsGlass) {
      expect(glass.filter).toContain('blur(24px)');
      expect(glass.filter).toContain('saturate(');
      expect(glass.background).toContain('linear-gradient(');
    } else {
      expect(glass.background).toBe('none');
    }

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    expect(await main.boundingBox()).toEqual(mainBefore);
  });
}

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

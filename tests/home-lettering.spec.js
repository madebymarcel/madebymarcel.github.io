import { expect, test } from '@playwright/test';

async function expectComplete(page) {
  await expect(page.getByRole('heading', { name: 'Made by Marcel' })).toBeVisible();
  await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '1');
  await expect(page.locator('.wordmark-role')).toHaveCSS('opacity', '1');
  const drawing = page.locator('.wordmark-drawing');
  await expect(drawing).toBeVisible();
  await expect
    .poll(() =>
      drawing.evaluate((svg) => {
        const paths = [...svg.querySelectorAll('path')];
        return (
          paths.length > 0 &&
          paths.every((path) => {
            const style = globalThis.getComputedStyle(path);
            return Number(style.opacity) === 1 && Number(style.fillOpacity) === 1;
          })
        );
      }),
    )
    .toBe(true);
}

test('reduced motion presents the complete wordmark without an entrance', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expectComplete(page);
  expect(
    await page
      .locator('#home')
      .evaluate((home) =>
        home.getAnimations({ subtree: true }).some((a) => a.playState === 'running'),
      ),
  ).toBe(false);
});

test('the hidden bookmark rail remains reachable with a keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const rail = page.locator('app-bookmark-navigation');
  await expect(rail).toHaveCSS('opacity', '0');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Tab');
  const about = page.getByRole('link', { name: 'About', exact: true });
  await expect(about).toBeFocused();
  await expect(rail).toHaveCSS('opacity', '1');
  await about.press('Enter');
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeFocused();
});

test.describe('Wordmark animation', { tag: '@extended' }, () => {
  test.use({ reducedMotion: 'no-preference' });

  test('scrolling away and reversing restores the wordmark', async ({ page }) => {
    await page.goto('/');
    await expectComplete(page);
    await page
      .locator('#about')
      .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('.wordmark-role')).toHaveCSS('opacity', '0');
    await page.evaluate(() => globalThis.scrollTo({ top: 0, behavior: 'instant' }));
    await expectComplete(page);
  });

  test('rapid scroll reversals during the entrance leave the wordmark readable', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '0');
    await page.locator('#home').evaluate(async (home) => {
      for (const progress of [0.6, 0.2, 1.3, 0]) {
        globalThis.scrollTo({ top: home.offsetHeight * progress, behavior: 'instant' });
        await new Promise((resolve) => globalThis.requestAnimationFrame(resolve));
      }
    });
    await expectComplete(page);
  });

  test('enabling reduced motion interrupts the entrance', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '0');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expectComplete(page);
  });
});

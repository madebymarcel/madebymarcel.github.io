import { expect, test } from '@playwright/test';

test('home shows one complete wordmark with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Made by Marcel' })).toBeVisible();
  await expect(
    page.locator('#home').getByText('Front-end developer', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Design enthusiast', { exact: true })).toBeVisible();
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

test('home draws and fills the letters before revealing the caption', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const letters = page.locator('.wordmark-drawing path');
  await expect(letters.last()).toHaveCSS('fill-opacity', '0');
  const initial = await letters.evaluateAll((elements) =>
    elements.map((element) => ({
      fill: Number(globalThis.getComputedStyle(element).fillOpacity),
      stroke: Number.parseFloat(globalThis.getComputedStyle(element).strokeDashoffset),
    })),
  );
  expect(initial.some((letter) => letter.fill === 0 && letter.stroke > 0)).toBe(true);
  await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '0');
  await expect(letters.first()).toHaveCSS('stroke-dashoffset', '0px');
  await expect(letters.last()).toHaveCSS('fill-opacity', '1');
  await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '1');
  for (const letter of await letters.all()) {
    await expect(letter).toHaveCSS('fill-opacity', '1');
    await expect(letter).toHaveCSS('stroke-dashoffset', '0px');
  }
});

test('scrolling dissolves the wordmark after its entrance and reversing restores the same drawing', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const rail = page.locator('app-bookmark-navigation');
  const letters = page.locator('.wordmark-drawing path');
  await expect(rail).toHaveCSS('opacity', '0');
  await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '1');
  const scrollTo = async (progress) => {
    await page.locator('#home').evaluate((element, value) => {
      globalThis.scrollTo({
        top: element.offsetTop + element.offsetHeight * value,
        behavior: 'instant',
      });
    }, progress);
  };
  await scrollTo(0.18);
  await expect(rail).toHaveCSS('opacity', '1');
  await expect(letters.first()).toHaveCSS('fill-opacity', '0');
  await expect(letters.first()).toHaveCSS('stroke-dashoffset', '0px');
  const spacing = await letters.evaluateAll((elements) =>
    elements.map(
      (element) => new globalThis.DOMMatrix(globalThis.getComputedStyle(element).transform).m41,
    ),
  );
  expect(spacing[0]).toBeLessThan(0);
  expect(spacing[5]).toBeGreaterThan(0);
  const role = page.locator('.wordmark-role');
  const interest = page.locator('.wordmark-interest');
  const roleStyle = await role.evaluate((element) => ({
    opacity: Number(globalThis.getComputedStyle(element).opacity),
    x: new globalThis.DOMMatrix(globalThis.getComputedStyle(element).transform).m41,
  }));
  const interestX = await interest.evaluate(
    (element) => new globalThis.DOMMatrix(globalThis.getComputedStyle(element).transform).m41,
  );
  expect(roleStyle.opacity).toBeGreaterThan(0);
  expect(roleStyle.opacity).toBeLessThan(1);
  expect(roleStyle.x).toBeLessThan(0);
  expect(interestX).toBeGreaterThan(0);
  await scrollTo(0.34);
  await expect
    .poll(async () =>
      Number.parseFloat(
        await letters
          .first()
          .evaluate((element) => globalThis.getComputedStyle(element).strokeDashoffset),
      ),
    )
    .toBeGreaterThan(0);
  await expect(role).toHaveCSS('opacity', '0');
  await expect(page.locator('.wordmark-diamond')).toHaveCSS('opacity', '0');
  await scrollTo(0.4);
  await expect(letters.last()).toHaveCSS('opacity', '0');
  await scrollTo(0.18);
  await expect(letters.first()).toHaveCSS('opacity', '1');
  await expect(letters.first()).toHaveCSS('stroke-dashoffset', '0px');
  await scrollTo(0);
  await expect(rail).toHaveCSS('opacity', '0');
  await expect(role).toHaveCSS('opacity', '1');
  for (const letter of await letters.all()) {
    await expect(letter).toHaveCSS('fill-opacity', '1');
    await expect(letter).toHaveCSS('stroke-dashoffset', '0px');
    await expect(letter).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  }
});

test('the wordmark stays anchored during rapid scroll reversals', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const wordmark = page.locator('.hero-wordmark');
  await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '1');
  await page.evaluate(() => globalThis.document.fonts.ready);
  const positions = await wordmark.evaluate(async (element) => {
    const home = globalThis.document.getElementById('home');
    const measure = () => {
      const bounds = element.getBoundingClientRect();
      return { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height };
    };
    const samples = [measure()];
    for (const progress of [0.05, 0.3, 1.3, 0.12, 2.1, 0.36, 0]) {
      globalThis.scrollTo({ top: home.offsetHeight * progress, behavior: 'instant' });
      // Check immediately and on the next frame to catch scroll/animation timing differences.
      samples.push(measure());
      await new Promise((resolve) => globalThis.requestAnimationFrame(resolve));
      samples.push(measure());
    }
    return samples;
  });
  for (const position of positions) {
    expect(position.x).toBeCloseTo(positions[0].x, 1);
    expect(position.y).toBeCloseTo(positions[0].y, 1);
    expect(position.width).toBeCloseTo(positions[0].width, 1);
    expect(position.height).toBeCloseTo(positions[0].height, 1);
  }
  await expect(page.locator('.wordmark-drawing path').last()).toHaveCSS('fill-opacity', '1');
  await page.locator('#home').evaluate((element) => {
    globalThis.scrollTo({ top: element.offsetHeight * 0.6, behavior: 'instant' });
  });
  await expect(page.locator('.wordmark-drawing path').last()).toHaveCSS('opacity', '0');
  await expect(page.locator('.wordmark-role')).toHaveCSS('opacity', '0');
});

test('scrolling during the entrance hands control to the reversible exit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const letters = page.locator('.wordmark-drawing path');
  await expect(letters.last()).toHaveCSS('fill-opacity', '0');
  await page.locator('#home').evaluate((element) => {
    globalThis.scrollTo({ top: element.offsetHeight * 0.4, behavior: 'instant' });
  });
  await expect(letters.last()).toHaveCSS('opacity', '0');
  await page.evaluate(() => globalThis.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '1');
  for (const letter of await letters.all()) {
    await expect(letter).toHaveCSS('opacity', '1');
    await expect(letter).toHaveCSS('fill-opacity', '1');
    await expect(letter).toHaveCSS('stroke-dashoffset', '0px');
  }
});

test('enabling reduced motion during the entrance shows the complete wordmark', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const letters = page.locator('.wordmark-drawing path');
  await expect(letters.last()).toHaveCSS('fill-opacity', '0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.wordmark-caption')).toHaveCSS('opacity', '1');
  for (const letter of await letters.all()) {
    await expect(letter).toHaveCSS('fill-opacity', '1');
    await expect(letter).toHaveCSS('stroke-dashoffset', '0px');
  }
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

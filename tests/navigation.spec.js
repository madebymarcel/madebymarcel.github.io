import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('home contains all sections in order without a header', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Made by Marcel');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'About',
    'Experience',
    'Contact',
  ]);
  const sections = await page
    .locator('[data-page-section]')
    .evaluateAll((elements) =>
      elements.map((element) => ({ id: element.id, top: element.getBoundingClientRect().top })),
    );
  expect(sections.map((section) => section.id)).toEqual(['home', 'about', 'experience', 'contact']);
  for (let index = 1; index < sections.length; index++) {
    expect(sections[index].top).toBeGreaterThan(sections[index - 1].top);
  }
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeInViewport();
});

test('bookmarks scroll to sections, focus headings and highlight the current section', async ({
  page,
}) => {
  await page.goto('/');
  const navigation = page.getByRole('navigation', { name: 'Primary' });
  for (const label of ['About', 'Experience', 'Contact']) {
    const link = navigation.getByRole('link', { name: label, exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/#${label.toLowerCase()}$`));
    await expect(page.getByRole('heading', { name: label, exact: true })).toBeFocused();
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(navigation.locator('a[aria-current]')).toHaveCount(1);
    const top = await page
      .locator(`#${label.toLowerCase()}`)
      .evaluate((element) => element.getBoundingClientRect().top);
    // Scroll positions can round a fractional section offset to the nearest pixel.
    expect(Math.round(top)).toBeGreaterThanOrEqual(0);
    expect(top).toBeLessThanOrEqual(40);
  }
});

test('manual scrolling updates the active bookmark and reselecting a bookmark scrolls again', async ({
  page,
}) => {
  await page.goto('/#about');
  const navigation = page.getByRole('navigation', { name: 'Primary' });
  await expect(navigation.getByRole('link', { name: 'About', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await page.locator('#experience').evaluate((element) => element.scrollIntoView());
  await expect(navigation.getByRole('link', { name: 'Experience', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect(page).toHaveURL(/\/#about$/);
  await navigation.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeFocused();
  await expect(navigation.getByRole('link', { name: 'About', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await page.evaluate(() => globalThis.scrollTo(0, 0));
  await expect(navigation.locator('a[aria-current]')).toHaveCount(0);
});

test('bookmark navigation supports browser history', async ({ page }) => {
  await page.goto('/');
  const navigation = page.getByRole('navigation', { name: 'Primary' });
  await navigation.getByRole('link', { name: 'About', exact: true }).click();
  await navigation.getByRole('link', { name: 'Contact', exact: true }).click();
  await page.goBack();
  await expect(navigation.getByRole('link', { name: 'About', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await page.goForward();
  await expect(navigation.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  );
});

test('bookmarks are bordered, rounded only on the left and fixed to the lower right', async ({
  page,
}) => {
  test.skip(page.viewportSize().width <= 600, 'Mobile uses a bottom bar');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const navigation = page.getByRole('navigation', { name: 'Primary' });
  const about = navigation.getByRole('link', { name: 'About', exact: true });
  const contact = navigation.getByRole('link', { name: 'Contact', exact: true });
  for (const tab of await navigation.locator('.bookmark').all()) {
    await expect(tab).toHaveCSS('border-top-left-radius', '12px');
    await expect(tab).toHaveCSS('border-top-right-radius', '0px');
    await expect(tab).toHaveCSS('border-bottom-right-radius', '0px');
    await expect(tab).toHaveCSS('border-bottom-left-radius', '12px');
    await expect(tab).toHaveCSS('border-top-width', '1px');
    await expect(tab).toBeInViewport();
  }
  const bounds = await contact.boundingBox();
  const viewport = await page.evaluate(() => ({
    width: globalThis.document.documentElement.clientWidth,
    height: globalThis.innerHeight,
  }));
  expect(bounds.x + bounds.width).toBeCloseTo(viewport.width, 0);
  expect(bounds.y).toBeGreaterThan(viewport.height / 2);
  await about.click();
  await expect(about).toHaveAttribute('aria-current', 'location');
  await expect(about).toHaveCSS('background-color', 'rgb(11, 94, 85)');
  const colors = await navigation.evaluate((element) =>
    Array.from(
      element.querySelectorAll('a'),
      (link) => globalThis.getComputedStyle(link).backgroundColor,
    ),
  );
  expect(colors[0]).not.toBe(colors[1]);
  expect(colors[1]).toBe(colors[2]);
});

test('skip link moves keyboard focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('unknown direct URL displays a helpful 404 page', async ({ page }) => {
  await page.goto('/this-page-is-not-here');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'About', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeFocused();
  await expect(page).toHaveURL(/\/#about$/);
});

test('mobile navigation fits one bottom row and leaves the full column for projects', async ({
  page,
}) => {
  await page.goto('/#experience');
  const navigation = page.getByRole('navigation');
  for (const width of [390, 320, 600]) {
    await page.setViewportSize({ width, height: 844 });
    const bar = await navigation.boundingBox();
    expect(bar.y + bar.height).toBeCloseTo(844, 0);
    const section = await page.locator('#experience').boundingBox();
    expect(section.x * 2 + section.width).toBeCloseTo(width, 0);
    for (const language of ['Nederlands', 'English']) {
      const tabs = navigation.locator('.bookmark');
      await expect(tabs).toHaveCount(5);
      for (const tab of await tabs.all()) {
        await expect(tab).toBeInViewport({ ratio: 1 });
        const bounds = await tab.boundingBox();
        expect(bounds.y).toBeCloseTo(bar.y + 8, 0);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.width).toBeGreaterThanOrEqual(44);
      }
      await navigation.getByRole('button', { name: language }).click();
    }
  }
});

import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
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
    expect(Math.round(top)).toBeGreaterThanOrEqual(0);
    await expect(page.getByRole('heading', { name: label, exact: true })).toBeInViewport();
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

test('skip link moves keyboard focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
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

test('mobile navigation stays below the reading area in both languages', async ({ page }) => {
  await page.goto('/#experience');
  const navigation = page.getByRole('navigation');
  for (const width of [390, 320, 600]) {
    await page.setViewportSize({ width, height: 844 });
    const section = await page.locator('#experience').boundingBox();
    expect(section.width).toBeGreaterThan(width * 0.8);
    for (const language of ['Nederlands', 'English']) {
      const bar = await navigation.boundingBox();
      expect(bar.y + bar.height).toBeCloseTo(844, 0);
      const controls = navigation.locator('a,button');
      const first = await controls.first().boundingBox();
      for (const control of await controls.all()) {
        await expect(control).toBeInViewport({ ratio: 1 });
        const bounds = await control.boundingBox();
        expect(bounds.y).toBeCloseTo(first.y, 0);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.width).toBeGreaterThanOrEqual(44);
      }
      await navigation.getByRole('button', { name: language }).click();
    }
  }
  await page.evaluate(() => globalThis.scrollTo(0, globalThis.document.body.scrollHeight));
  const footer = await page.getByRole('contentinfo').boundingBox();
  expect(Math.round(footer.y + footer.height)).toBeLessThanOrEqual(
    Math.ceil((await navigation.boundingBox()).y),
  );
});

test('desktop filters stay beside the results and clear the navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#experience');
  const bar = page.getByRole('navigation');
  await expect(bar).toBeInViewport({ ratio: 1 });
  const filters = page.getByRole('group', { name: 'Filter projects by technology' });
  const sidebar = await filters.boundingBox();
  const projects = page.getByRole('article');
  const project = await projects.first().boundingBox();
  expect(sidebar.x + sidebar.width).toBeLessThanOrEqual(project.x);
  expect(project.y).toBeLessThan(sidebar.y + sidebar.height);
  expect(project.x + project.width).toBeLessThanOrEqual((await bar.boundingBox()).x);

  await projects.last().evaluate((card) => card.scrollIntoView());
  const teamwork = filters.getByText('Teamwork', { exact: true });
  await expect(teamwork).toBeInViewport();
  await teamwork.click();
  await filters.getByRole('button', { name: /^Jira \(/ }).click();
  await expect(projects.first()).toBeInViewport();

  await page.setViewportSize({ width: 390, height: 844 });
  const stacked = await filters.boundingBox();
  expect((await projects.first().boundingBox()).y).toBeGreaterThanOrEqual(
    stacked.y + stacked.height,
  );
});

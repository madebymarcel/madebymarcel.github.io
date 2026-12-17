import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

async function checkAccessibility(page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(
    violations.map(({ id, nodes }) => ({
      id,
      failures: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    })),
  ).toEqual([]);
}

// Each hash targets the same document. Scan distinct UI states instead.
for (const colorScheme of ['light', 'dark']) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('portfolio and expanded filters are accessible', async ({ page }) => {
      await page.goto('/#experience');
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await expect(page.getByRole('article').first()).toBeVisible();
      await checkAccessibility(page);

      const filters = page.getByRole('group', { name: 'Filter projects by technology' });
      await filters.getByText('Development', { exact: true }).click();
      await filters.getByRole('button', { name: /^React \(/ }).click();
      await page.getByRole('button', { name: 'More technologies' }).first().click();
      await expect(page.getByRole('button', { name: 'Show fewer' })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      await checkAccessibility(page);
    });

    test('404 page is accessible', { tag: '@extended' }, async ({ page }) => {
      await page.goto('/this-page-is-not-here');
      await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
      await checkAccessibility(page);
    });
  });
}

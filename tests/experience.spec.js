import { expect, test } from '@playwright/test';

test('card badges and filters narrow the same project list', async ({ page }) => {
  await page.goto('/#experience');
  const section = page.locator('#experience');
  const filters = section.getByRole('group', { name: 'Filter projects by technology' });
  const cards = section.getByRole('article');
  const initial = await cards.count();
  const mika = cards.filter({ hasText: 'Slimmer AI' });
  await mika.getByRole('button', { name: 'Orval' }).click();
  const orval = filters.getByRole('button', { name: /^Orval / });
  await expect(orval).toHaveAttribute('aria-pressed', 'true');
  await expect(mika).toBeVisible();
  await expect(section.getByText('Gryptic')).toHaveCount(0);
  await filters.getByRole('button', { name: /^Python / }).click();
  await expect(section.getByRole('status')).toContainText('No projects');
  await expect(cards).toHaveCount(0);
  await orval.click();
  await expect(section.getByText('Gryptic')).toBeVisible();
  await filters.getByRole('button', { name: /^All / }).click();
  await expect(cards).toHaveCount(initial);
});

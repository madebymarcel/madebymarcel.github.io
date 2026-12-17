import { expect, test } from '@playwright/test';

test('card badges and filters narrow the same project list', async ({ page }) => {
  await page.goto('/#experience');
  const section = page.locator('#experience');
  const filters = section.getByRole('group', { name: 'Filter projects by technology' });
  const cards = section.getByRole('article');
  const initial = await cards.count();
  const mika = cards.filter({ hasText: 'Mika' });
  await mika.getByRole('button', { name: 'Orval' }).click();
  const orval = filters.getByRole('button', { name: 'Orval', exact: true });
  await expect(orval).toHaveAttribute('aria-pressed', 'true');
  await expect(mika).toBeVisible();
  await expect(section.getByText('Gryptic', { exact: true })).toHaveCount(0);
  await filters.getByText('Development', { exact: true }).click();
  await filters.getByRole('button', { name: /^Python / }).click();
  await expect(section.getByRole('status')).toContainText('No projects');
  await expect(cards).toHaveCount(0);
  await orval.click();
  await expect(section.getByText('Gryptic', { exact: true })).toBeVisible();
  await filters.getByRole('button', { name: /^All / }).click();
  await expect(cards).toHaveCount(initial);
});

test('switches languages without losing filters and remembers Dutch', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#experience');
  const cards = page.getByRole('article');
  await expect(cards).toHaveCount(11);
  await cards.filter({ hasText: 'Mika' }).getByRole('button', { name: 'Orval' }).click();
  await page.getByRole('button', { name: 'Nederlands' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('financiële AI-assistent');
  await expect(cards.first()).toContainText('mei 2025');
  await page.getByRole('button', { name: 'Alle (11)' }).click();
  await expect(cards).toHaveCount(11);
  await expect(cards.last()).toContainText('Stagiair');
  await expect(cards.filter({ hasText: 'IkDus' })).toContainText('Ongeveer drie maanden');
  await page.reload();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(cards.last()).toContainText('intern');
});

test('filters by team practices and keeps selected badges visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#experience');
  const filters = page.getByRole('group', { name: 'Filter projects by technology' });
  const cards = page.getByRole('article');
  const teamwork = filters.getByText('Teamwork', { exact: true });
  await teamwork.click();
  const scrum = filters.getByRole('button', { name: 'Scrum (6)' });
  await scrum.click();
  await expect(cards).toHaveCount(6);
  await scrum.click();
  await expect(filters.getByRole('combobox')).toHaveCount(0);

  await expect(filters.getByRole('button', { name: /^Python / })).toHaveCount(0);
  const jira = filters.getByRole('button', { name: 'Jira (1)' });
  await jira.click();
  await teamwork.click();
  await expect(filters.getByRole('button', { name: 'Jira', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('ByYourSite');
  await cards.getByRole('button', { name: 'More technologies' }).click();
  await expect(cards.getByRole('button', { name: 'Google Analytics' })).toBeVisible();
});

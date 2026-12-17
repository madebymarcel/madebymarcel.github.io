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
  await expect(filters.getByRole('button', { name: 'Python (0)' })).toBeDisabled();
  await expect(cards).toHaveCount(1);
  await orval.click();
  await filters.getByRole('button', { name: 'Python (1)' }).click();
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

test('Confluence narrows badge counts without reordering or hiding options', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#experience');
  const filters = page.getByRole('group', { name: 'Filter projects by technology' });
  for (const name of ['Teamwork', 'Development', 'APIs and authentication']) {
    await filters.getByText(name, { exact: true }).click();
  }
  const options = filters.locator('details button');
  const labels = async () =>
    (await options.allTextContents()).map((label) => label.trim().replace(/\s*\(\d+\)$/, ''));
  const order = await labels();
  const badge = (name) => filters.getByRole('button', { name, exact: true });
  await expect(badge('React (7)')).toBeEnabled();
  await badge('Confluence (4)').click();
  await expect(page.getByRole('article')).toHaveCount(4);
  await expect(badge('React (4)')).toBeEnabled();
  await expect(badge('Scrum (4)')).toBeEnabled();
  await expect(badge('Drupal 8 (0)')).toBeDisabled();
  expect(await labels()).toEqual(order);
  await badge('Orval (1)').click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(badge('Confluence (1)')).toHaveAttribute('aria-pressed', 'true');
  await badge('Orval (1)').click();
  await expect(badge('React (4)')).toBeEnabled();
  await badge('All (11)').click();
  await expect(badge('Drupal 8 (1)')).toBeEnabled();
  await expect(badge('React (7)')).toBeEnabled();
});

test('project badges follow the localised filter groups and alphabetical order', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#experience');
  const section = page.locator('#experience');
  const card = section.getByRole('article').filter({ hasText: 'Gryptic' });
  await card.getByRole('button', { name: 'More technologies' }).click();
  for (const lang of ['en', 'nl']) {
    if (lang === 'nl') await page.getByRole('button', { name: 'Nederlands' }).click();
    const collator = new Intl.Collator(lang, { sensitivity: 'base', numeric: true });
    const collect = (groups) =>
      groups.evaluateAll((elements) =>
        elements.map((group) => ({
          name: group.querySelector('summary span, strong').textContent.trim(),
          badges: Array.from(group.querySelectorAll('button'), (button) =>
            button.textContent.trim().replace(/\s*\(\d+\)$/, ''),
          ),
        })),
      );
    const filters = await collect(section.locator('details'));
    const stack = await collect(card.locator('.category'));
    expect(stack.length).toBeGreaterThan(1);
    expect(stack.map((group) => group.name)).toEqual(
      filters
        .map((group) => group.name)
        .filter((name) => stack.some((group) => group.name === name)),
    );
    for (const group of [...filters, ...stack]) {
      expect(group.badges).toEqual([...group.badges].sort(collator.compare));
    }
    for (const group of stack) {
      expect(filters.find((filter) => filter.name === group.name).badges).toEqual(
        expect.arrayContaining(group.badges),
      );
    }
  }
});

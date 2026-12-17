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
  await expect(filters.locator('[data-tech=python]')).toHaveCount(0);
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

test('Confluence removes unavailable badges and preserves the order of matches', async ({
  page,
}) => {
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
  await expect(filters.locator('[data-tech=drupal-8]')).toHaveCount(0);
  const remaining = await labels();
  expect(remaining).toEqual(order.filter((label) => remaining.includes(label)));
  await expect(filters.locator('details button').filter({ hasText: /\(0\)/ })).toHaveCount(0);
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

test('badges pop while wrapped matches slide in, and reset interrupts the animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#experience');
  const panel = page.getByRole('group', { name: 'Filter projects by technology' });
  await panel.getByText('Teamwork', { exact: true }).click();
  await panel.getByText('Development', { exact: true }).click();
  const phases = await panel.evaluate((root) => {
    const button = (id) => root.querySelector('[data-tech="' + id + '"]');
    const original = new Map(
      Array.from(root.querySelectorAll('details[open] button'), (b) => [b, b.offsetTop]),
    );
    button('confluence').click();
    const exit = button('python').getAnimations()[0];
    const fading = exit.effect.getKeyframes().at(-1).opacity;
    const wrapped = Array.from(original).filter(([b, y]) => !b.inert && b.offsetTop < y);
    const fromRight = wrapped.some(([b]) =>
      b
        .getAnimations()
        .some((animation) =>
          animation.effect
            .getKeyframes()
            .some(
              (frame) =>
                frame.transform?.startsWith('translateX(') && !frame.transform.includes('-'),
            ),
        ),
    );
    const animations = root.getAnimations({ subtree: true });
    const lastExit = Math.max(
      ...animations
        .filter((a) => a.effect.target.inert)
        .map((a) => a.effect.getComputedTiming().endTime),
    );
    const seek = (ms) => {
      for (const animation of animations) {
        animation.pause();
        animation.currentTime = ms;
      }
      return wrapped.map(([b]) => b.getBoundingClientRect().left);
    };
    const earlier = seek(lastExit * 0.5);
    const later = seek(lastExit * 0.65);
    const overlapping = later.some((x, i) => x < earlier[i] - 1);
    button('slack').click();
    root.querySelector('.toolbar button').click();
    return { fading: Number(fading), fromRight, overlapping };
  });
  expect(phases).toEqual({ fading: 0, fromRight: true, overlapping: true });
  await expect(panel.getByRole('button', { name: 'Python (1)' })).toBeEnabled();
  await expect(page.getByRole('article')).toHaveCount(11);
});

test('wrapped badges clear the mask before switching lines in both directions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#experience');
  const panel = page.getByRole('group', { name: 'Filter projects by technology' });
  await panel.getByText('Development', { exact: true }).click();
  const checks = await panel.evaluate(async (root) => {
    const results = [];
    for (const up of [true, false]) {
      const row = root.querySelector('details[open] .badges');
      const original = new Map(Array.from(row.querySelectorAll('button'), (b) => [b, b.offsetTop]));
      root.querySelector(up ? '[data-tech="jira"]' : '.toolbar button').click();
      const bounds = row.getBoundingClientRect();
      const margin = parseFloat(globalThis.getComputedStyle(row).overflowClipMargin) || 0;
      const wrapped = [...original].filter(([b, y]) => !b.inert && b.offsetTop !== y);
      results.push(
        wrapped.length > 0 &&
          wrapped.every(([b, y]) => {
            const animation = b.getAnimations()[0];
            animation.pause();
            const frames = animation.effect.getKeyframes();
            const swap = frames.find((f, i) => f.offset > 0 && f.offset === frames[i + 1]?.offset);
            if (!swap) return false;
            const time = swap.offset * animation.effect.getTiming().duration;
            const sample = (ms) => {
              animation.currentTime = ms;
              const rect = b.getBoundingClientRect();
              return {
                left: rect.left,
                right: rect.right,
                top: rect.top - row.getBoundingClientRect().top,
              };
            };
            const before = sample(time - 0.01);
            const after = sample(time + 0.01);
            const [left, right] = up ? [before, after] : [after, before];
            return (
              Math.abs(before.top - y) < 1 &&
              Math.abs(after.top - b.offsetTop) < 1 &&
              left.right <= bounds.left - margin &&
              right.left >= bounds.right + margin
            );
          }),
      );
      for (const animation of root.getAnimations({ subtree: true })) animation.finish();
      await new Promise((resolve) =>
        globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve)),
      );
    }
    return results;
  });
  expect(checks).toEqual([true, true]);
});

test('badges leave and return in reading order within each open category', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#experience');
  const panel = page.getByRole('group', { name: 'Filter projects by technology' });
  await panel.getByText('Teamwork', { exact: true }).click();
  await panel.getByText('Development', { exact: true }).click();
  const waves = await panel.evaluate(async (root) => {
    const timings = () =>
      Array.from(root.querySelectorAll('details[open]'), (group) =>
        Array.from(group.querySelectorAll('button')).flatMap((button) =>
          button
            .getAnimations()
            .filter((animation) => animation.effect.getKeyframes()[0].opacity !== undefined)
            .map((animation) => animation.effect.getTiming().delay),
        ),
      );
    root.querySelector('[data-tech="confluence"]').click();
    const exit = timings();
    await Promise.all(root.getAnimations({ subtree: true }).map((animation) => animation.finished));
    await new Promise((resolve) =>
      globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve)),
    );
    root.querySelector('.toolbar button').click();
    return { exit, enter: timings() };
  });
  for (const [index, delays] of waves.enter.entries()) {
    expect(delays[0]).toBeGreaterThan(0);
    expect(delays).toHaveLength(waves.exit[index].length);
    expect(delays.slice(1).every((delay, index) => delay > delays[index])).toBe(true);
  }
  for (const delays of waves.exit) {
    expect(delays.length).toBeGreaterThan(1);
    expect(delays[0]).toBe(0);
    expect(delays.at(-1)).toBeLessThanOrEqual(321);
    expect(delays.slice(1).every((delay, index) => delay > delays[index])).toBe(true);
  }
});

test('resetting Vue reveals each returning badge only after slides clear its slot', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#experience');
  const panel = page.getByRole('group', { name: 'Filter projects by technology' });
  await panel.getByText('Teamwork', { exact: true }).click();
  await panel.getByText('Development', { exact: true }).click();
  const result = await panel.evaluate(async (root) => {
    // Reproduce the recording where CSS wraps past Create React App.
    root.style.maxWidth = '620px';
    const badges = () => [...root.querySelectorAll('details[open] button')];
    root.querySelector('[data-tech="vue"]').click();
    await Promise.all(root.getAnimations({ subtree: true }).map((a) => a.finished));
    await new Promise((resolve) =>
      globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve)),
    );
    const existing = new Set(badges());
    root.querySelector('.toolbar button').click();
    const animations = root.getAnimations({ subtree: true });
    for (const a of animations) a.pause();
    const returning = badges().filter((b) => !existing.has(b));
    const collisions = new Set();
    const end = Math.max(...animations.map((a) => a.effect.getComputedTiming().endTime));
    for (let ms = 0; ms <= end; ms += 10) {
      for (const a of animations) a.currentTime = ms;
      const moving = [...existing].map((b) => [b, b.getBoundingClientRect()]);
      for (const b of returning) {
        if (Number(globalThis.getComputedStyle(b).opacity) === 0) continue;
        const row = b.parentElement.getBoundingClientRect();
        const left = row.left + b.offsetLeft;
        const top = row.top + b.offsetTop;
        for (const [other, rect] of moving) {
          if (
            other.parentElement === b.parentElement &&
            Math.abs(rect.top - top) < 1 &&
            rect.right > left &&
            rect.left < left + b.offsetWidth
          )
            collisions.add(other.dataset.tech + ' over ' + b.dataset.tech);
        }
      }
    }
    return { returning: returning.map((b) => b.dataset.tech), collisions: [...collisions] };
  });
  expect(result.returning).toContain('create-react-app');
  expect(result.collisions).toEqual([]);
});

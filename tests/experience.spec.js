import { expect, test } from '@playwright/test';

test.describe('Project filters', () => {
  test.use({ reducedMotion: 'reduce' });
  test.beforeEach(async ({ page }) => {
    await page.goto('/#experience');
  });

  test('card badges and category filters share the same selection', async ({ page }) => {
    const cards = page.getByRole('article');
    const initial = await cards.count();
    const filters = page.getByRole('group', { name: 'Filter projects by technology' });
    await cards.getByRole('button', { name: 'React', exact: true }).first().click();
    await filters.getByText('Development', { exact: true }).click();
    const option = filters.getByRole('button', { name: /^React \(/ });
    await expect(option).toHaveAttribute('aria-pressed', 'true');
    const results = await cards.count();
    expect(results).toBeGreaterThan(0);
    expect(results).toBeLessThan(initial);
    await expect(option).toHaveText('React (' + results + ')');
    await expect(
      cards.getByRole('button', { name: 'React', exact: true, pressed: true }),
    ).toHaveCount(results);
    await option.click();
    await expect(cards).toHaveCount(initial);
  });

  test('combining filters narrows the available options and reset restores them', async ({
    page,
  }) => {
    const filters = page.getByRole('group', { name: 'Filter projects by technology' });
    const cards = page.getByRole('article');
    const initial = await cards.count();
    await filters.getByText('Teamwork', { exact: true }).click();
    await filters.getByText('Development', { exact: true }).click();
    const options = filters.locator('details[open] button');
    const before = await options.allTextContents();
    await filters.getByRole('button', { name: /^React \(/ }).click();
    await expect.poll(() => options.count()).toBeLessThan(before.length);
    await expect(options.filter({ hasText: /\(0\)/ })).toHaveCount(0);
    const second = filters.getByRole('button', { name: /^Confluence \(/ });
    const count = Number((await second.innerText()).match(/\((\d+)\)/)[1]);
    expect(count).toBeLessThan(await cards.count());
    await second.click();
    await expect(cards).toHaveCount(count);
    for (const name of ['React', 'Confluence']) {
      await expect(cards.getByRole('button', { name, exact: true, pressed: true })).toHaveCount(
        count,
      );
    }
    await filters.getByText('Teamwork', { exact: true }).click();
    await filters.getByRole('button', { name: 'Confluence', exact: true }).click();
    await filters.getByRole('button', { name: /^All / }).click();
    await filters.getByText('Teamwork', { exact: true }).click();
    await expect(cards).toHaveCount(initial);
    await expect(options).toHaveText(before);
  });

  test('changing language preserves filters and reload remembers the language', async ({
    page,
  }) => {
    const cards = page.getByRole('article');
    await cards.getByRole('button', { name: 'React', exact: true }).first().click();
    await expect(cards.first().getByRole('button', { name: 'React', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const count = await cards.count();
    await expect(cards.first().getByText('What I did', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Nederlands' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
    await expect(cards).toHaveCount(count);
    await expect(cards.first().getByText('Mijn werkzaamheden', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Alle / })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Ervaring', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test('reset interrupts an active transition and restores usable filters', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#experience');
  const panel = page.getByRole('group', { name: 'Filter projects by technology' });
  await panel.getByText('Teamwork', { exact: true }).click();
  const options = panel.locator('details[open] button');
  const before = await options.allTextContents();
  const cards = page.getByRole('article');
  const total = await cards.count();
  const interrupted = await panel.evaluate((root) => {
    root.querySelector('[data-tech="confluence"]').click();
    const running = root.getAnimations({ subtree: true }).length > 0;
    root.querySelector('.toolbar button').click();
    return running;
  });
  expect(interrupted).toBe(true);
  await expect(cards).toHaveCount(total);
  await expect(options).toHaveText(before);
  await panel.getByRole('button', { name: /^Jira \(/ }).click();
  await expect(cards).not.toHaveCount(total);
});

test.describe('Animated wrapping', { tag: '@extended' }, () => {
  test('wrapped badges clear the mask before switching lines in both directions', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/#experience');
    const panel = page.getByRole('group', { name: 'Filter projects by technology' });
    await panel.getByText('Teamwork', { exact: true }).click();
    await panel.getByText('Development', { exact: true }).click();
    const checks = await panel.evaluate(async (root) => {
      const results = [];
      // Retain the category container when filtering removes individual badges.
      const row = root.querySelector('[data-tech=react]').parentElement;
      for (const up of [true, false]) {
        const original = new Map(
          Array.from(row.querySelectorAll('button'), (b) => [b, b.offsetTop]),
        );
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
              const swap = frames.find(
                (f, i) => f.offset > 0 && f.offset === frames[i + 1]?.offset,
              );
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
});

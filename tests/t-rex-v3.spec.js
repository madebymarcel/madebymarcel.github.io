import { expect, test } from '@playwright/test';

test('V3 opens directly into the training workspace without legacy experiments', async ({
  page,
}) => {
  await page.goto('/projects/');
  await expect(page.getByRole('link', { name: 'Explore T. rex V3', exact: true })).toBeVisible();
  await expect(page.locator('a[href="/projects/t-rex"]')).toHaveCount(0);
  await expect(page.locator('a[href="/projects/t-rex-v2"]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Explore T. rex V3', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'T. rex V3', exact: true })).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Live training dinosaur side view' }),
  ).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Start training', exact: true })).toBeEnabled();
  await expect(page.getByText('DEP-MPO', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Physical validation' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Joint inspector' })).toHaveCount(0);
  await expect(page.getByLabel('Brain')).toHaveCount(0);
  await expect(page.getByLabel('Simulation workers')).not.toBeVisible();
  await page.getByText('Session settings', { exact: true }).click();
  await expect(page.getByLabel('Simulation workers')).toBeVisible();
});

test('the mobile workspace fits narrow screens and keeps controls touch-sized', async ({
  page,
}) => {
  await page.goto('/projects/t-rex-v3/');
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({
      scroll: globalThis.document.documentElement.scrollWidth,
      viewport: globalThis.document.documentElement.clientWidth,
    }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport + 1);
    const start = page.getByRole('button', { name: 'Start training', exact: true });
    const bounds = await start.boundingBox();
    expect(bounds?.height ?? 0).toBeGreaterThanOrEqual(44);
    await expect(
      page.getByRole('img', { name: 'Live training dinosaur side view' }),
    ).toBeInViewport();
  }
});

test('default DEP-MPO training can pause, save, reload and safely cancel a reset', async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.goto('/projects/t-rex-v3/');
  await page.getByText('Session settings', { exact: true }).click();
  await page.getByLabel('Simulation workers').selectOption('1');
  await page.getByLabel('Episode limit (s)').fill('5');
  await page.getByText('Session settings', { exact: true }).click();
  await page.getByRole('button', { name: 'Start training', exact: true }).click();
  await expect(page.getByRole('progressbar', { name: 'Exploration warmup' })).toBeVisible();
  await expect(page.getByTestId('update-count')).toHaveText('0');
  await page.getByText('Training diagnostics', { exact: true }).click();
  await expect(page.getByTestId('decision-count')).toHaveText(/^[1-9]\d*$/, { timeout: 120000 });
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save checkpoint', exact: true })).toBeEnabled();
  await expect(page.getByTestId('pending-count')).toHaveText('0');
  const savedEpisodes = await page.getByTestId('episode-count').textContent();
  const savedReplay = await page.getByTestId('replay-count').textContent();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save checkpoint', exact: true }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toMatch(/^trex-v3-dep-mpo-\d+\.json$/);
  const file = await download.path();
  if (!file) throw new Error('Checkpoint download missing');
  await expect(page.getByRole('button', { name: 'Load checkpoint', exact: true })).toBeEnabled();
  await page.locator('#training-checkpoint').setInputFiles(file);
  await expect(page.getByTestId('episode-count')).toHaveText(savedEpisodes ?? '');
  await expect(page.getByTestId('replay-count')).toHaveText(savedReplay ?? '');
  await expect(page.getByRole('button', { name: 'Resume training', exact: true })).toBeEnabled();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByText('Session settings', { exact: true }).click();
  await page.getByRole('button', { name: 'New session', exact: true }).click();
  await expect(page.getByText('Start over? Unsaved training progress will be lost.')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByTestId('episode-count')).toHaveText(savedEpisodes ?? '');
  await expect(page.getByRole('button', { name: 'Start fresh', exact: true })).toHaveCount(0);
});

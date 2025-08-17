import { test, expect } from '@playwright/test';

test('Search returns results on NZ Herald', async ({ page }) => {
  await page.goto('https://www.nzherald.co.nz/');

  // Open search
  await page.getByRole('button', { name: 'Search' }).click();

  // Fill and submit
  const searchBox = page.getByRole('textbox', { name: 'Search' });
  await expect(searchBox).toBeVisible({ timeout: 10_000 });
  await searchBox.fill('economy');
  await searchBox.press('Enter');

  await page.waitForFunction(() => {
    return document.querySelectorAll('article').length > 0;
  }, { timeout: 15000 });

  // Count results
  const results = page.locator('article');
  const count = await results.count();
  expect(count).toBeGreaterThan(0);

  // Log first article text (even if hidden)
  const firstTitle = await results.first().innerText();
  console.log('First result found:', firstTitle);

  // Screenshot for debugging
  // await page.screenshot({ path: 'nzherald-results.png', fullPage: true });

  await page.pause();
});

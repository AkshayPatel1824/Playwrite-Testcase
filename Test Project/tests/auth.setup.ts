import * as dotenv from 'dotenv';
dotenv.config();

import fs from 'node:fs';
import { test, expect } from '@playwright/test';

const EMAIL = process.env.USER_EMAIL!;
const PASSWORD = process.env.USER_PASSWORD!;
const STATE_PATH = 'auth/nzherald.json';

test.setTimeout(90_000);

// Skip the setup if we already have a session (unless you force it)
test.skip(fs.existsSync(STATE_PATH) && !process.env.FORCE_LOGIN, 'Session already exists, skipping login.');

test('Login once and save session', async ({ page, context }) => {
  await page.goto('https://www.nzherald.co.nz/my-account/identity/', { waitUntil: 'domcontentloaded' });

  // Best-effort cookie banner close (don’t wait for it)
  const cookieAccept = page.getByRole('button', { name: /accept|agree|ok/i });
  if (await cookieAccept.count()) cookieAccept.first().click().catch(() => {});

  // Email → Continue
  const emailInput = page.locator('#identity-email-address, [data-test-ui="identity-email-field"]');
  await emailInput.waitFor({ state: 'visible', timeout: 20_000 });
  await emailInput.fill(EMAIL);
  await emailInput.press('Tab'); // trigger validation

  const continueBtn = page.locator('[data-test-ui="identity-submit-button"]');
  await expect(continueBtn).toBeEnabled({ timeout: 10_000 });

  // Click and wait for next page (don’t just click)
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 25_000 }),
    continueBtn.click()
  ]);

  // Password → Sign in
  const pwdInput = page.locator('[data-test-ui="password-field"], input[name="password"], #password-field');
  await pwdInput.waitFor({ state: 'visible', timeout: 20_000 });
  await pwdInput.fill(PASSWORD);

  const signInBtn = page.locator(
    ':is([data-test-ui="form-submit"], button:has-text("Sign in"), button:has-text("Sign In"), button:has-text("Log in"), button:has-text("Log In"))'
  ).first();

  // ⏩ Click and wait for next page
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 25_000 }),
    signInBtn.click()
  ]);

  // Assert we’re on homepage and the search button is visible (cheap & stable)
  await page.goto('https://www.nzherald.co.nz/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: /Search/i })).toBeVisible({ timeout: 10_000 });

  // Save session
  await context.storageState({ path: STATE_PATH });
});

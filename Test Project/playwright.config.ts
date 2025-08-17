import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  retries: 1,                     // auto-retry one time if a page is slow
  expect: { timeout: 10_000 },    // sane default for assertions
  use: {
    baseURL: 'https://www.nzherald.co.nz/',
    headless: false,               // faster and more stable
    trace: 'retain-on-failure',
    video: 'off',                 // turn off to speed up; re-enable if you need
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { storageState: undefined },
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'auth/nzherald.json',
      },
      dependencies: ['setup'],
      testMatch: /nzherald\.spec\.ts/,
    },
  ],
});

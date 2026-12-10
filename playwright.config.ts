import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

/**
 * Playwright configuration for the whole project.
 * - BASE_URL can be overridden through an environment variable (see .env.example).
 * - testIdAttribute = 'data-qa' because the site uses this attribute as an automation hook,
 *   so page.getByTestId('login-email') can be used instead of long CSS/XPath selectors.
 */
export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',

  // Every test creates its own user, so running in parallel is safe.
  fullyParallel: true,
  forbidOnly: isCI,
  // The public site is sometimes slow/flaky -> controlled retries (every retry keeps a trace).
  retries: isCI ? 2 : 1,
  // Keep the worker count low so the public site is not overloaded.
  workers: 1,

  timeout: 60_000,
  expect: { timeout: 20_000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'reports/raw/results.json' }],
    ['junit', { outputFile: 'reports/raw/junit.xml' }],
  ],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://automationexercise.com',
    testIdAttribute: 'data-qa',
    locale: 'en-US',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});

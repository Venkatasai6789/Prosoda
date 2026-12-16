import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E configuration for Aprixia Childhood Apraxia Screening System.
 * Connects headless Chromium browser to Vite dev server (:5173) and FastAPI backend (:8000).
 */
export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.ts/,
  /* Run tests in files in serial to preserve clinical state workflow */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on failure if needed */
  retries: 0,
  /* Opt out of parallel tests on the clinical SQLite state machine */
  workers: 1,
  /* Maximum time one test can run for (allow for openSMILE + HuBERT ML inference) */
  timeout: 120_000,
  expect: {
    timeout: 30_000,
  },
  /* Reporter to use. */
  reporter: [
    ['list'],
    ['json', { outputFile: '../.agents/teamwork/worker_agent06_qa/playwright-report.json' }],
    ['html', { outputFolder: '../.agents/teamwork/worker_agent06_qa/playwright-html-report', open: 'never' }],
  ],
  /* Shared settings for all the projects below. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'http://localhost:5173',
    /* Collect trace when retrying the failed test. */
    trace: 'retain-on-failure',
    screenshot: 'on',
    video: 'off',
    headless: true,
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /* Web servers configuration */
  webServer: [
    {
      command: 'powershell -Command "cd ..; & \'ml-child-speech-disorder-classification/.venv/Scripts/python.exe\' -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"',
      url: 'http://127.0.0.1:8000/api/v1/health',
      reuseExistingServer: true,
      timeout: 90_000,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5173',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});

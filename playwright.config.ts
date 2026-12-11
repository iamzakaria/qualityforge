import { defineConfig, devices } from '@playwright/test';
import { config } from './src/config.js';

const chromiumChannel = {
  channel: process.env.QF_SYSTEM_CHROME === '1' ? 'chrome' : 'chromium',
};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 30_000,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/playwright.json' }],
    ['allure-playwright'],
  ],
  use: {
    baseURL: config.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'node demo.mjs',
        url: config.BASE_URL,
        reuseExistingServer: false,
      },
  projects: [
    {
      name: 'chromium',
      testMatch: /\b(ui|journey)\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], ...chromiumChannel },
    },
    {
      name: 'firefox',
      testMatch: /\b(ui|journey)\.spec\.ts$/,
      use: devices['Desktop Firefox'],
    },
    {
      name: 'webkit',
      testMatch: /\b(ui|journey)\.spec\.ts$/,
      use: devices['Desktop Safari'],
    },
    {
      name: 'mobile',
      testMatch: /\b(ui|journey)\.spec\.ts$/,
      use: { ...devices['Pixel 7'], ...chromiumChannel },
    },
    { name: 'api', testMatch: /\b(api|auth)\.spec\.ts$/ },
    ...(process.env.QF_VISUAL === '1'
      ? [
          {
            name: 'visual',
            testMatch: /visual\.spec\.ts$/,
            use: {
              ...devices['Desktop Chrome'],
              ...chromiumChannel,
              viewport: { width: 800, height: 450 },
              colorScheme: 'light' as const,
            },
          },
        ]
      : []),
    ...(process.env.QF_DATABASE === '1'
      ? [{ name: 'database', testMatch: /database\.spec\.ts$/ }]
      : []),
  ],
});

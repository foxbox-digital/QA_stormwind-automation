const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './specs/mobile',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['html', { outputFolder: 'mobile-report' }],
    ['allure-playwright', { outputFolder: 'allure-results-mobile' }],
    // JSON reporter added only in CI for results parsing
    ...(process.env.CI ? [['json', { outputFile: 'mobile-results.json' }]] : []),
  ],
  timeout: 60000,
  expect: {
    timeout: 5000,
  },
  use: {
    baseURL: process.env.BASE_URL || 'https://test-spectre.pantheonsite.io/',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: true,
  },

  projects: [
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 13'] },
    },
  ],
});

// @ts-check
const os = require('os');
const { defineConfig, devices } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'https://www.demoblaze.com';

module.exports = defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Un reintento absorbe caídas momentáneas del sitio de prácticas (ERR_EMPTY_RESPONSE,
  // recursos que no cargan). Si un test pasa solo en el reintento, Playwright y Allure lo marcan como flaky.
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          Sitio: BASE_URL,
          Navegador: 'Chromium (Playwright)',
          Node: process.version,
          'Sistema operativo': `${os.platform()} ${os.release()}`,
        },
      },
    ],
  ],

  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'id',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    // Evidencias automáticas: se adjuntan al reporte de Allure cuando un test falla
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});

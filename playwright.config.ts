import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.ORION_PORT);
if (!port) {
  throw new Error('ORION_PORT must be set to run the acceptance tests');
}

export default defineConfig({
  testDir: 'tests/acceptance',
  // Keep artifacts away from the JUnit file, which Playwright would otherwise clean.
  outputDir: 'test-results/artifacts',
  reporter: [
    ['list'],
    ['junit', { outputFile: 'test-results/acceptance.xml' }],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: { baseURL: `http://localhost:${port}` },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    env: { ORION_PORT: String(port) },
  },
});

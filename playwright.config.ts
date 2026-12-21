import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

const frontendDirectory = resolve(process.env['FRONTEND_DIR'] ?? '../central-qa-frontend');
const proxyConfig = resolve(process.cwd(), 'proxy.integration.conf.json');

export default defineConfig({
  testDir: './e2e/tests',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  use: {
    baseURL: 'http://127.0.0.1:14200',
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: {
    command: `./node_modules/.bin/ng serve --host 127.0.0.1 --port 14200 --proxy-config "${proxyConfig}"`,
    cwd: frontendDirectory,
    url: 'http://127.0.0.1:14200',
    reuseExistingServer: false,
    timeout: 120_000
  }
});

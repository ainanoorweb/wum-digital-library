import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// PREVIEW_URL lets the same smoke test run against the live GitHub Pages site.
const live = process.env.PREVIEW_URL;
const local = 'http://localhost:4173/wum-digital-library/';
const system = '/opt/pw-browsers/chromium';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: live ?? local,
    trace: 'retain-on-failure',
    launchOptions: existsSync(system) ? { executablePath: system } : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: live
    ? undefined
    : {
        command: 'npm run preview -- --port 4173 --strictPort',
        url: local,
        reuseExistingServer: !process.env.CI,
      },
});

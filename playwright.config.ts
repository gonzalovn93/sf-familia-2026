import { defineConfig } from '@playwright/test';

/** Uses the Microsoft Edge already installed on Windows — no browser download. */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5181',
    channel: 'msedge',
    trace: 'off',
  },
  webServer: {
    command: 'npx vite --port 5181 --strictPort',
    url: 'http://localhost:5181',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'phone-390', use: { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2, isMobile: true } },
    { name: 'surface-1440', use: { viewport: { width: 1440, height: 960 }, hasTouch: true } },
    { name: 'tablet-820', use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
  ],
});

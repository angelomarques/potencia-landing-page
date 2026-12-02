import { defineConfig, devices } from "@playwright/test";

const e2ePort = Number(process.env.E2E_PORT || 3000);
const stubPort = Number(process.env.DOWNLOADS_STUB_PORT || 4599);
const baseURL = `http://127.0.0.1:${e2ePort}`;
const stubBaseURL = `http://127.0.0.1:${stubPort}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: "node e2e/fixtures/downloads-api-stub.mjs",
      url: `${stubBaseURL}/__health`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
      env: {
        DOWNLOADS_STUB_PORT: String(stubPort),
      },
    },
    {
      command: `pnpm dev --port ${e2ePort}`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
      env: {
        DOWNLOADS_API_URL: `${stubBaseURL}/api/downloads/public`,
        DOWNLOADS_API_CACHE_MS: "0",
      },
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});

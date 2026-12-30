import { defineConfig } from "@playwright/test";
const url = process.env.GRADIENCE_URL || "http://127.0.0.1:3000";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 120000,
  workers: 1,
  use: {
    baseURL: url,
    channel: process.env.CI ? undefined : "chrome",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "corepack pnpm dev",
    url: url,
    reuseExistingServer: true,
    timeout: 120000,
  },
});

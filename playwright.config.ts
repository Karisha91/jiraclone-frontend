import { defineConfig, devices } from "@playwright/test";

// Needs the backend at VITE_API_URL, and Google Chrome. E2E_URL tests an app that already runs somewhere else.
const url = process.env.E2E_URL ?? "http://localhost:5173";

export default defineConfig({
  testDir: "e2e",
  use: { ...devices["Desktop Chrome"], channel: "chrome", baseURL: url, trace: "retain-on-failure" },
  webServer: process.env.E2E_URL ? undefined : { command: "npm run dev", url, reuseExistingServer: true },
});

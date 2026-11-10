import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";

// Next reads .env.local itself; the test runner needs E2E_EMAIL and E2E_PASSWORD from it too.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3100;
export const AUTH_FILE = "e2e/.auth/recruiter.json";

const signedIn = { storageState: AUTH_FILE };

export default defineConfig({
  testDir: "./e2e",
  globalTeardown: "./e2e/global-teardown.ts",
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  // The three widths every feature is checked at. Phone uses touch, so pointer: coarse applies.
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "phone-375",
      dependencies: ["setup"],
      use: { ...devices["iPhone 13"], viewport: { width: 375, height: 812 }, browserName: "chromium", ...signedIn },
    },
    { name: "tablet-768", dependencies: ["setup"], use: { viewport: { width: 768, height: 1024 }, ...signedIn } },
    { name: "desktop-1280", dependencies: ["setup"], use: { viewport: { width: 1280, height: 900 }, ...signedIn } },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});

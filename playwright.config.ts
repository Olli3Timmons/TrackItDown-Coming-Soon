import { defineConfig } from "@playwright/test"

// Runs the visitor journeys against the production build, in the Edge already on this PC (no browser download).
// RESEND_API_KEY is emptied so the support form can never send a real email from a test.
export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://localhost:3111", channel: "msedge" },
  webServer: { command: "npm run build && npm run start -- -p 3111", url: "http://localhost:3111", env: { RESEND_API_KEY: "" }, reuseExistingServer: false, timeout: 180_000 },
})

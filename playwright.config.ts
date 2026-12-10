import { defineConfig, devices } from "@playwright/test"

const PORT = 4173

/*
 * ─── End-to-end tests ────────────────────────────────────────────────────────
 *
 * Runs against a real build served like a static host, so the CSP <meta>,
 * the SPA fallback and the chunk loading are tested as users get them.
 * The backend is not needed: tests answer API calls with page.route().
 * ─────────────────────────────────────────────────────────────────────────────
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    /*
     * ─── Server ──────────────────────────────────────────────────────────────
     *
     * scripts/serve-dist.ts, not `vite preview`: it serves the built
     * index.html as the hosts do (see that file).
     * ─────────────────────────────────────────────────────────────────────────
     */
    command: `pnpm build:dev && node scripts/serve-dist.ts ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    /*
     * ─── Build env ───────────────────────────────────────────────────────────
     *
     * Shell VITE_ variables win over .env.development, so the build doesn't
     * depend on a developer's (gitignored) env file. The API URL must match
     * API_URL in e2e/fixtures.ts.
     * ─────────────────────────────────────────────────────────────────────────
     */
    env: {
      VITE_APP_NAME: "E2E App",
      VITE_APP_ENV: "development",
      VITE_API_URL: "http://api.e2e.test",
      VITE_I18N_ENABLED: "true",
      VITE_SENTRY_ENABLED: "false",
      VITE_SENTRY_DSN: "",
      VITE_SENTRY_TRACES_SAMPLE_RATE: "0",
    },
  },
})

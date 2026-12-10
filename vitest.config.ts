import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

/*
 * ─── Unit and component tests ────────────────────────────────────────────────
 *
 * Separate from vite.config.ts: tests need none of its build plugins
 * (TanStack Start, Sentry, the env check), only React and the @/ alias.
 * End-to-end tests live in e2e/ and run with Playwright, not here.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [viteReact()],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    /*
     * ─── Test env ────────────────────────────────────────────────────────────
     *
     * Fixed values, so tests don't depend on a developer's .env files.
     * ─────────────────────────────────────────────────────────────────────────
     */
    env: {
      VITE_APP_NAME: "Test App",
      VITE_APP_ENV: "development",
      VITE_API_URL: "http://api.test",
      VITE_I18N_ENABLED: "true",
      VITE_SENTRY_ENABLED: "false",
      VITE_SENTRY_DSN: "",
      VITE_SENTRY_TRACES_SAMPLE_RATE: "0",
    },
  },
})

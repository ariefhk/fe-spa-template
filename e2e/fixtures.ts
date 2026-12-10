import { test as base, expect, type Page } from "@playwright/test"

export const API_URL = "http://api.e2e.test"

/*
 * ─── Test fixtures ───────────────────────────────────────────────────────────
 *
 * Every test starts in English (the base locale is id) and fails on any
 * browser console error, which includes CSP violations, hydration errors and
 * failed chunk loads: a page that renders but logs those is still broken.
 * A test that expects an error removes it with expectConsoleError().
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text())
      })
      page.on("pageerror", (error) => errors.push(error.message))
      /*
       * ─── Start in English ──────────────────────────────────────────────────
       *
       * Only when no locale is stored yet: the init script runs on every
       * load, and switching language reloads the page.
       * ───────────────────────────────────────────────────────────────────────
       */
      await page.addInitScript(() => {
        if (!localStorage.getItem("PARAGLIDE_LOCALE")) {
          localStorage.setItem("PARAGLIDE_LOCALE", "en")
        }
      })
      await use(errors)
      expect(errors, "browser console errors").toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/**
 * ─── expectConsoleError ──────────────────────────────────────────────────────
 *
 * Asserts that an error matching `pattern` was logged and removes it, so the
 * fixture's "no console errors" check passes.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function expectConsoleError(errors: string[], pattern: RegExp) {
  const index = errors.findIndex((error) => pattern.test(error))
  expect(errors, `console error matching ${pattern}`).toContainEqual(
    expect.stringMatching(pattern)
  )
  errors.splice(index, 1)
}

export const user = {
  userId: "u-1",
  fullname: "Dina Pratama",
  email: "dina@example.com",
  profileImage: "",
  phoneNumber: "",
  role: { roleId: "r-1", name: "admin" },
  organization: { organizationId: "o-1", name: "Example" },
}

/*
 * ─── mockApi ─────────────────────────────────────────────────────────────────
 *
 * A logged-in backend: login returns a token, /user/me the user above.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function mockApi(page: Page) {
  await page.route(`${API_URL}/auth/login`, (route) =>
    route.fulfill({
      json: { statusCode: 200, payload: { token: "e2e-token" } },
    })
  )
  await page.route(`${API_URL}/user/me`, (route) =>
    route.fulfill({ json: { statusCode: 200, payload: user } })
  )
}

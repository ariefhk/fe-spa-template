import { AxeBuilder } from "@axe-core/playwright"

import { expect, expectConsoleError, test } from "./fixtures"

test("an unknown URL shows the 404 page, also on a direct load", async ({
  page,
}) => {
  await page.goto("/does/not/exist")

  await expect(
    page.getByText("The requested page could not be found.")
  ).toBeVisible()
})

test("the language switch changes the UI language", async ({ page }) => {
  await page.goto("/login")

  await page.getByLabel("Language").selectOption("id")

  await expect(page.getByRole("button", { name: "Masuk" })).toBeVisible()
  await expect(page.locator("html")).toHaveAttribute("lang", "id")
})

/*
 * ─── Shell ───────────────────────────────────────────────────────────────────
 *
 * Checks the raw HTML, not the DOM: React re-renders <head> on hydration,
 * and a CSP <meta> stays in force once parsed even if it is removed later.
 * ─────────────────────────────────────────────────────────────────────────────
 */
test("the shell has a CSP, noindex and the app name", async ({ request }) => {
  const html = await (await request.get("/login")).text()

  expect(html).toMatch(
    /<meta http-equiv="Content-Security-Policy" content="[^"]*script-src 'self' 'sha256-/
  )
  expect(html).toContain('<meta name="robots" content="noindex, nofollow"/>')
  expect(html).toContain("<title>E2E App</title>")
})

test("the CSP blocks an injected inline script", async ({
  page,
  consoleErrors,
}) => {
  await page.goto("/login")

  const ran = await page.evaluate(() => {
    const script = document.createElement("script")
    script.textContent = "window.__injected = true"
    document.head.append(script)
    return "__injected" in window
  })

  expect(ran).toBe(false)
  expectConsoleError(consoleErrors, /Content Security Policy/)
})

/*
 * ─── Accessibility ───────────────────────────────────────────────────────────
 *
 * axe finds about a third of accessibility problems (names, labels, roles,
 * contrast); keyboard use and screen reader flow still need a manual check.
 * ─────────────────────────────────────────────────────────────────────────────
 */
for (const path of ["/login", "/about", "/does/not/exist"]) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    /*
     * ─── Page fade-in ────────────────────────────────────────────────────────
     *
     * axe measuring contrast mid-fade reports half-transparent text as too
     * light. Reduced motion only drops the slide (Motion keeps opacity
     * animations), so wait until every faded element is fully opaque.
     * ─────────────────────────────────────────────────────────────────────────
     */
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(path)
    await page.waitForLoadState("networkidle")
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll("[style*='opacity']")).every(
        (el) => getComputedStyle(el).opacity === "1"
      )
    )

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze()

    expect(results.violations).toEqual([])
  })
}

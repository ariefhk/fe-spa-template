import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

import { overwriteGetLocale } from "@/paraglide/runtime"

/*
 * ─── Test locale ─────────────────────────────────────────────────────────────
 *
 * English in every test, whatever the machine's language, so assertions on
 * text are stable.
 * ─────────────────────────────────────────────────────────────────────────────
 */
overwriteGetLocale(() => "en")

/*
 * ─── scrollTo ────────────────────────────────────────────────────────────────
 *
 * jsdom has no layout, so it doesn't implement it; the router's scroll
 * restoration calls it on every navigation.
 * ─────────────────────────────────────────────────────────────────────────────
 */
window.scrollTo = () => {}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

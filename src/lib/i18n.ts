import { env } from "@/env"
import {
  baseLocale,
  getLocale,
  overwriteGetLocale,
  overwriteSetLocale,
} from "@/paraglide/runtime"

/**
 * ─── initI18n ────────────────────────────────────────────────────────────────
 *
 * Call once before the first render. With VITE_I18N_ENABLED=false the locale
 * is pinned to the base locale: a value left in localStorage or the browser
 * language must not switch the app.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function initI18n() {
  if (!env.i18nEnabled) {
    overwriteGetLocale(() => baseLocale)
    overwriteSetLocale(() => {})
  }

  if (typeof document !== "undefined") {
    document.documentElement.lang = getLocale()
  }
}

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/shadcn/native-select"
import { env } from "@/env"
import { m } from "@/paraglide/messages"
import {
  getLocale,
  isLocale,
  locales,
  setLocale,
  type Locale,
} from "@/paraglide/runtime"

/*
 * ─── Locale names ────────────────────────────────────────────────────────────
 *
 * Each language is named in itself, so a user can find theirs whatever the
 * current locale is.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const localeNames: Record<Locale, string> = {
  id: "Bahasa Indonesia",
  en: "English",
}

/**
 * ─── LocaleSwitcher ──────────────────────────────────────────────────────────
 *
 * Renders nothing when VITE_I18N_ENABLED=false.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function LocaleSwitcher() {
  if (!env.i18nEnabled) return null

  return (
    <NativeSelect
      size="sm"
      aria-label={m.common_language()}
      defaultValue={getLocale()}
      onChange={(event) => {
        const locale = event.target.value
        /*
         * ─── Switch locale ───────────────────────────────────────────────────
         *
         * setLocale saves the choice and reloads the page in that locale.
         * ─────────────────────────────────────────────────────────────────────
         */
        if (isLocale(locale)) void setLocale(locale)
      }}
    >
      {locales.map((locale) => (
        <NativeSelectOption key={locale} value={locale} lang={locale}>
          {localeNames[locale]}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}

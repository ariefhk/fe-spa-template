import { envSchema, formatEnvError } from "@/lib/env-schema"

/**
 * ─── Environment variables ───────────────────────────────────────────────────
 *
 * Values come from .env.development (dev server, build:dev) or
 * .env.production (build:prod). They are baked in at build time and are
 * public: never put secrets in a VITE_ variable.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(formatEnvError(parsed.error, import.meta.env.MODE))
}

export const env = {
  appEnv: parsed.data.VITE_APP_ENV,
  appName: parsed.data.VITE_APP_NAME,
  isProduction: parsed.data.VITE_APP_ENV === "production",
  apiUrl: parsed.data.VITE_API_URL,
  i18nEnabled: parsed.data.VITE_I18N_ENABLED,
  sentry: {
    enabled: parsed.data.VITE_SENTRY_ENABLED,
    dsn: parsed.data.VITE_SENTRY_DSN || undefined,
    tracesSampleRate: parsed.data.VITE_SENTRY_TRACES_SAMPLE_RATE,
  },
} as const

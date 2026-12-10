import { z } from "zod"

/**
 * ─── Env schema ──────────────────────────────────────────────────────────────
 *
 * Shared by src/env.ts (the app reads env through it) and vite.config.ts
 * (the build stops on a missing or invalid variable instead of shipping an
 * app that crashes on load). No import.meta here: vite.config runs in Node.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const envSchema = z
  .object({
    VITE_APP_ENV: z.enum(["development", "production"]),
    /*
     * ─── App name ────────────────────────────────────────────────────────────
     *
     * Page title and header. Set per project instead of editing the code.
     * ─────────────────────────────────────────────────────────────────────────
     */
    VITE_APP_NAME: z.string().min(1),
    VITE_API_URL: z.url(),
    /*
     * ─── i18n switch ─────────────────────────────────────────────────────────
     *
     * "false" pins the app to the base locale (project.inlang) and hides the
     * language switcher.
     * ─────────────────────────────────────────────────────────────────────────
     */
    VITE_I18N_ENABLED: z.enum(["true", "false"]).transform((v) => v === "true"),
    VITE_SENTRY_ENABLED: z
      .enum(["true", "false"])
      .transform((v) => v === "true"),
    /*
     * ─── Sentry DSN ──────────────────────────────────────────────────────────
     *
     * A DSN only lets the browser send events; it is public by design.
     * ─────────────────────────────────────────────────────────────────────────
     */
    VITE_SENTRY_DSN: z.union([z.url(), z.literal("")]).optional(),
    /*
     * ─── Trace sample rate ───────────────────────────────────────────────────
     *
     * Share of page loads and navigations traced (0 to 1). Errors are always sent.
     * ─────────────────────────────────────────────────────────────────────────
     */
    VITE_SENTRY_TRACES_SAMPLE_RATE: z.coerce.number().min(0).max(1).default(0),
  })
  .refine((e) => !e.VITE_SENTRY_ENABLED || e.VITE_SENTRY_DSN, {
    message: "VITE_SENTRY_DSN is required when VITE_SENTRY_ENABLED=true",
    path: ["VITE_SENTRY_DSN"],
  })

export function formatEnvError(error: z.ZodError, mode: string) {
  return `Invalid environment variables (mode "${mode}"). Check .env.${mode}, or the host's environment variables on Netlify / Vercel.\n${z.prettifyError(error)}`
}

import { z } from "zod"

/**
 * ─── Auth search params ──────────────────────────────────────────────────────
 *
 * `?redirect=` on the auth pages: where to go after logging in.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const authSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
})

/**
 * ─── safeRedirect ────────────────────────────────────────────────────────────
 *
 * Only allow paths inside this app, so `?redirect=https://evil.com` is ignored.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const safeRedirect = (redirect: string | undefined) =>
  redirect?.startsWith("/") && !redirect.startsWith("//") ? redirect : "/"

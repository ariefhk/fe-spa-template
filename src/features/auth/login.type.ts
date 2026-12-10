import { z } from "zod"

import type { ApiResponse } from "@/lib/api-response"
import { m } from "@/paraglide/messages"

const PASSWORD_MIN = 4

/**
 * ─── Login schema ────────────────────────────────────────────────────────────
 *
 * Login form input, validated with zod before it is sent. Messages are
 * functions so they are translated when shown, not when this file loads
 * (before lib/i18n.ts has picked the locale).
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const loginInputSchema = z.object({
  email: z.email({ error: () => m.login_email_invalid() }),
  password: z.string().min(PASSWORD_MIN, {
    error: () => m.login_password_min({ min: PASSWORD_MIN }),
  }),
})

/**
 * ─── LoginInput ──────────────────────────────────────────────────────────────
 *
 * Body of POST /auth/login.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type LoginInput = z.infer<typeof loginInputSchema>

/**
 * ─── LoginResponse ───────────────────────────────────────────────────────────
 *
 * Response of POST /auth/login. Plain type: not checked at runtime.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type LoginResponse = ApiResponse<{ token: string }>

import type { z } from "zod"

import type { authSearchSchema } from "@/features/auth/utils/redirect"
import type { ApiResponse } from "@/lib/api-response"

/**
 * ─── User ────────────────────────────────────────────────────────────────────
 *
 * The logged-in user, as returned by GET /user/me.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type User = {
  userId: string
  fullname: string
  email: string
  profileImage: string
  phoneNumber: string
  role: {
    roleId: string
    name:
      | "agent"
      | "mentor"
      | "supervisor"
      | "admin"
      | "ticketing-admin"
      | "ticketing-member"
      | "external-user"
  }
  organization: { organizationId: string; name: string }
}

/**
 * ─── MeResponse ──────────────────────────────────────────────────────────────
 *
 * Response of GET /user/me. Plain type: not checked at runtime.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type MeResponse = ApiResponse<User>

/**
 * ─── AuthSearch ──────────────────────────────────────────────────────────────
 *
 * Search params on the auth pages, e.g. /login?redirect=/settings.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type AuthSearch = z.infer<typeof authSearchSchema>

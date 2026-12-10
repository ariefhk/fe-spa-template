import { createFileRoute, redirect } from "@tanstack/react-router"

import { AuthLayout } from "@/components/layouts/auth-layout"
import { authStorage } from "@/features/auth/utils/auth-storage"
import { authSearchSchema, safeRedirect } from "@/features/auth/utils/redirect"

export const Route = createFileRoute("/_auth")({
  validateSearch: authSearchSchema,
  /*
   * ─── Already logged in ─────────────────────────────────────────────────────
   *
   * Already logged in: skip the login page.
   * ───────────────────────────────────────────────────────────────────────────
   */
  beforeLoad: ({ search }) => {
    if (authStorage.isLoggedIn()) {
      throw redirect({ href: safeRedirect(search.redirect) })
    }
  },
  component: AuthLayout,
})

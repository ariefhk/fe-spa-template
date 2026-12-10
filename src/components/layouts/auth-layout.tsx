import { Outlet } from "@tanstack/react-router"

import { LocaleSwitcher } from "@/components/common/locale-switcher"
import { PageTransition } from "@/components/common/page-transition"

/**
 * ─── AuthLayout ──────────────────────────────────────────────────────────────
 *
 * Login, signup, forgot password: only for logged-out users.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function AuthLayout() {
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-muted p-6">
      <div className="absolute top-4 right-4">
        <LocaleSwitcher />
      </div>
      <div className="w-full max-w-sm">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </div>
    </div>
  )
}

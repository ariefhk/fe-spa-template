import { Outlet } from "@tanstack/react-router"

import { PageTransition } from "@/components/common/page-transition"

/**
 * ─── PublicLayout ────────────────────────────────────────────────────────────
 *
 * Pages anyone can open, logged in or not (e.g. an about or landing page).
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <main className="mx-auto w-full max-w-3xl flex-1 p-6">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  )
}

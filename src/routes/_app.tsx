import { createFileRoute, redirect } from "@tanstack/react-router"

import { AppLayout } from "@/components/layouts/app-layout"
import { authStorage } from "@/features/auth/utils/auth-storage"

export const Route = createFileRoute("/_app")({
  /*
   * ─── Login required ────────────────────────────────────────────────────────
   *
   * Not logged in: go to login and come back here afterwards.
   * ───────────────────────────────────────────────────────────────────────────
   */
  beforeLoad: ({ location }) => {
    if (!authStorage.isLoggedIn()) {
      throw redirect({ to: "/login", search: { redirect: location.href } })
    }
  },
  component: AppLayout,
})

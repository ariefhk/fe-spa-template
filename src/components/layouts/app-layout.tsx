import { Outlet } from "@tanstack/react-router"
import { useEffect } from "react"

import { LocaleSwitcher } from "@/components/common/locale-switcher"
import { PageTransition } from "@/components/common/page-transition"

import { Button } from "@/components/shadcn/button"
import { env } from "@/env"
import { useMe } from "@/features/auth/api/get-me.api"
import { useLogout } from "@/features/auth/hooks/use-logout"
import { setSentryUser } from "@/lib/sentry"
import { m } from "@/paraglide/messages"

/**
 * ─── AppLayout ───────────────────────────────────────────────────────────────
 *
 * Everything behind login.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function AppLayout() {
  const logout = useLogout()
  const { data: me } = useMe()
  const user = me?.payload

  useEffect(() => {
    if (!user) return
    setSentryUser({
      id: user.userId,
      role: user.role.name,
      organizationId: user.organization.organizationId,
    })
  }, [user])

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-14 items-center justify-between border-b px-6">
        <span className="font-medium">{env.appName}</span>
        <div className="flex items-center gap-3">
          {me && (
            <span className="text-sm text-muted-foreground">
              {me.payload.fullname}
            </span>
          )}
          <LocaleSwitcher />
          <Button variant="ghost" size="sm" onClick={logout}>
            {m.common_logout()}
          </Button>
        </div>
      </header>
      <main className="flex-1 p-6">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  )
}

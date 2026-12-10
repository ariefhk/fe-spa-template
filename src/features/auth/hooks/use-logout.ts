import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"

import { authStorage } from "@/features/auth/utils/auth-storage"
import { setSentryUser } from "@/lib/sentry"

/**
 * ─── useLogout ───────────────────────────────────────────────────────────────
 *
 * Clears the session and cached data, then goes to the login page.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return async () => {
    authStorage.clearToken()
    setSentryUser(null)
    await router.navigate({ to: "/login" })
    /*
     * ─── Clear cache last ────────────────────────────────────────────────────
     *
     * After navigating, so the app layout doesn't refetch /user/me on its way out.
     * ─────────────────────────────────────────────────────────────────────────
     */
    queryClient.clear()
  }
}

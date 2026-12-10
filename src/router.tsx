import { QueryClientProvider } from "@tanstack/react-query"
import { createRouter as createTanStackRouter } from "@tanstack/react-router"

import { MotionProvider } from "@/components/common/motion-provider"
import { NetworkBanner } from "@/components/common/network-banner"
import { PageLoader } from "@/components/common/page-loader"
import { ErrorPage } from "@/components/pages/error/error-page"
import { TooltipProvider } from "@/components/shadcn/tooltip"
import { initI18n } from "@/lib/i18n"
import { createQueryClient } from "@/lib/react-query"
import { initSentry } from "@/lib/sentry"

import { routeTree } from "./routeTree.gen"

export function getRouter() {
  initI18n()
  const queryClient = createQueryClient()

  const router = createTanStackRouter({
    routeTree,
    /*
     * ─── Router context ──────────────────────────────────────────────────────
     *
     * Loaders can prefetch: context.queryClient.ensureQueryData(...)
     * ─────────────────────────────────────────────────────────────────────────
     */
    context: { queryClient },
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <MotionProvider>
          <TooltipProvider>
            <NetworkBanner />
            {children}
          </TooltipProvider>
        </MotionProvider>
      </QueryClientProvider>
    ),
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    /*
     * ─── Pending component ───────────────────────────────────────────────────
     *
     * Shown in the prerendered shell until the client takes over.
     * ─────────────────────────────────────────────────────────────────────────
     */
    defaultPendingComponent: PageLoader,
    /*
     * ─── Error component ─────────────────────────────────────────────────────
     *
     * Replaces TanStack's default "Something went wrong!" box on every route.
     * ─────────────────────────────────────────────────────────────────────────
     */
    defaultErrorComponent: ErrorPage,
  })

  initSentry(router)
  return router
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}

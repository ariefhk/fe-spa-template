import { createFileRoute } from "@tanstack/react-router"

import { NotFoundPage } from "@/components/pages/error/not-found-page"

/**
 * ─── Catch-all route ─────────────────────────────────────────────────────────
 *
 * Catch-all for unknown URLs. A splat route instead of only the root's
 * notFoundComponent: in SPA mode the first client render must show the same
 * loading screen as the prerendered shell, and only lazily loaded route
 * components do that. The root notFoundComponent renders immediately, which
 * makes React's hydration fail on a direct visit or refresh of an unknown URL.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const Route = createFileRoute("/$")({ component: NotFoundPage })

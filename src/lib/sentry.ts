import type * as SentrySdk from "@sentry/react"
import type { AnyRouter } from "@tanstack/react-router"

import { env } from "@/env"
import { ApiError } from "@/lib/api-client"

/*
 * ─── Lazy SDK ────────────────────────────────────────────────────────────────
 *
 * The SDK is a separate chunk, downloaded only when VITE_SENTRY_ENABLED=true:
 * with Sentry off, users never load it. Calls made while it loads are queued
 * and replayed; with Sentry off they do nothing, so callers never check the
 * flag.
 * ─────────────────────────────────────────────────────────────────────────────
 */
type Sdk = typeof SentrySdk
type Pending = (sdk: Sdk) => void

/*
 * ─── Queue limit ─────────────────────────────────────────────────────────────
 *
 * Bounds memory if the SDK chunk never arrives.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const MAX_PENDING = 50

let sdk: Sdk | undefined
let pending: Pending[] = []
let started = false

function withSentry(fn: Pending) {
  if (!env.sentry.enabled) return
  if (sdk) fn(sdk)
  else if (pending.length < MAX_PENDING) pending.push(fn)
}

/**
 * ─── initSentry ──────────────────────────────────────────────────────────────
 *
 * Starts error reporting in the browser. Safe to call more than once.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function initSentry(router: AnyRouter) {
  if (!env.sentry.enabled || started || typeof window === "undefined") return
  started = true

  import("@sentry/react")
    .then((Sentry) => {
      Sentry.init({
        dsn: env.sentry.dsn,
        environment: env.appEnv,
        /*
         * ─── Release ─────────────────────────────────────────────────────────
         *
         * Written into index.html by scripts/postbuild.ts (git commit), so an
         * error points to the deploy it came from. Absent in dev.
         * ─────────────────────────────────────────────────────────────────────
         */
        release:
          document
            .querySelector('meta[name="sentry-release"]')
            ?.getAttribute("content") ?? undefined,
        integrations: [Sentry.tanstackRouterBrowserTracingIntegration(router)],
        tracesSampleRate: env.sentry.tracesSampleRate,
        /*
         * ─── Data collection ─────────────────────────────────────────────────
         *
         * The SDK collects all of these by default. Bodies would include the
         * login password and headers the auth token; the only user data sent
         * is the id from setSentryUser.
         * ─────────────────────────────────────────────────────────────────────
         */
        dataCollection: {
          userInfo: false,
          cookies: false,
          httpHeaders: false,
          httpBodies: [],
        },
        beforeSend: (event, hint) =>
          isExpectedError(hint.originalException) ? null : event,
      })
      sdk = Sentry
      for (const fn of pending) fn(Sentry)
      pending = []
    })
    .catch(() => {
      /*
       * ─── Load failure ──────────────────────────────────────────────────────
       *
       * Reporting is best effort: a failed chunk load must not break the app.
       * ───────────────────────────────────────────────────────────────────────
       */
      pending = []
    })
}

/**
 * ─── Expected errors ─────────────────────────────────────────────────────────
 *
 * 4xx are answers the UI already shows (wrong password, validation), and a
 * missing response is the user's own connection: neither is a bug to fix.
 * ─────────────────────────────────────────────────────────────────────────────
 */
function isExpectedError(error: unknown) {
  return (
    error instanceof ApiError &&
    (error.status === undefined || error.status < 500)
  )
}

export function captureException(error: unknown) {
  withSentry((Sentry) => Sentry.captureException(error))
}

/**
 * ─── reportUncaughtError ─────────────────────────────────────────────────────
 *
 * For hydrateRoot's onUncaughtError: errors no error boundary caught.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function reportUncaughtError(
  error: unknown,
  errorInfo: { componentStack?: string }
) {
  withSentry((Sentry) =>
    Sentry.reactErrorHandler()(error, {
      componentStack: errorInfo.componentStack ?? "",
    })
  )
}

type SentryUser = { id: string; role: string; organizationId: string }

/**
 * ─── setSentryUser ───────────────────────────────────────────────────────────
 *
 * Tags later events with who hit them. Pass null on logout.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function setSentryUser(user: SentryUser | null) {
  withSentry((Sentry) => {
    if (!user) {
      Sentry.setUser(null)
      return
    }
    Sentry.setUser({ id: user.id })
    Sentry.setTags({ role: user.role, organization_id: user.organizationId })
  })
}

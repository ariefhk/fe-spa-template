import { useQueryErrorResetBoundary } from "@tanstack/react-query"
import {
  Link,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router"
import { useEffect } from "react"

import { Button } from "@/components/shadcn/button"
import { env } from "@/env"
import { getErrorMessage } from "@/lib/error-message"
import { captureException } from "@/lib/sentry"
import { m } from "@/paraglide/messages"

/**
 * ─── ErrorPage ───────────────────────────────────────────────────────────────
 *
 * Shown when a route fails: a loader throws, a component crashes, or a query
 * gets a 5xx / network error (see `throwOnError` in lib/react-query.ts).
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const queryErrorResetBoundary = useQueryErrorResetBoundary()
  const { title, description } = getErrorMessage(error)

  useEffect(() => {
    captureException(error)
  }, [error])

  /*
   * ─── Query reset ───────────────────────────────────────────────────────────
   *
   * Let failed queries run again when the error boundary resets.
   * ───────────────────────────────────────────────────────────────────────────
   */
  useEffect(() => {
    queryErrorResetBoundary.clearReset()
  }, [queryErrorResetBoundary])

  const tryAgain = async () => {
    queryErrorResetBoundary.reset()
    await router.invalidate()
    reset()
  }

  /*
   * ─── Go to dashboard ───────────────────────────────────────────────────────
   *
   * Also clears the error when the dashboard is the page that failed:
   * navigating to the same URL alone would leave this screen up.
   * ───────────────────────────────────────────────────────────────────────────
   */
  const goToDashboard = () => {
    queryErrorResetBoundary.reset()
    reset()
  }

  return (
    <div
      role="alert"
      className="flex min-h-[60svh] flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="text-lg font-medium">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex gap-2">
        <Button onClick={tryAgain}>{m.error_try_again()}</Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/" onClick={goToDashboard} />}
        >
          {m.error_go_to_dashboard()}
        </Button>
      </div>
      {!env.isProduction && error instanceof Error && (
        <pre className="max-w-full overflow-auto rounded-lg bg-muted p-3 text-left text-xs text-muted-foreground">
          {error.stack ?? error.message}
        </pre>
      )}
    </div>
  )
}

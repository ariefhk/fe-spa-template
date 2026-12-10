import { Spinner } from "@/components/shadcn/spinner"
import { m } from "@/paraglide/messages"

/**
 * ─── PageLoader ──────────────────────────────────────────────────────────────
 *
 * Part of the prerendered shell, which is built in the base locale. Visible
 * text would differ from the user's locale on the client and break hydration
 * (React error 418), so it shows only a spinner. Its label may stay in the
 * base locale until the page replaces it; suppressHydrationWarning accepts
 * that.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function PageLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center text-muted-foreground">
      <Spinner
        className="size-5 motion-reduce:animate-none"
        aria-label={m.common_loading()}
        suppressHydrationWarning
      />
    </div>
  )
}

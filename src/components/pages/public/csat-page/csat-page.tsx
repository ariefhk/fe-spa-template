import { m } from "@/paraglide/messages"

/**
 * ─── CsatPage ────────────────────────────────────────────────────────────────
 *
 * Placeholder public page: replace with the customer satisfaction survey.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function CsatPage() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-lg font-medium">{m.csat_title()}</h1>
      <p className="text-sm text-muted-foreground">{m.csat_description()}</p>
    </div>
  )
}

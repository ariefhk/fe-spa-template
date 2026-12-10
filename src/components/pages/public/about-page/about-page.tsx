import { m } from "@/paraglide/messages"

/**
 * ─── AboutPage ───────────────────────────────────────────────────────────────
 *
 * Example public page: open to everyone, logged in or not. Replace or remove.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function AboutPage() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-lg font-medium">{m.about_title()}</h1>
      <p className="text-sm text-muted-foreground">{m.about_description()}</p>
    </div>
  )
}

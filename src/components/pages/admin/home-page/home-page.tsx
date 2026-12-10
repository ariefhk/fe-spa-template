import { m } from "@/paraglide/messages"

export function HomePage() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-lg font-medium">{m.home_title()}</h1>
      <p className="text-sm text-muted-foreground">{m.home_description()}</p>
    </div>
  )
}

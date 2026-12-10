import { m } from "@/paraglide/messages"

export function NotFoundPage() {
  return (
    <div className="container mx-auto p-4 pt-16">
      <h1>{m.not_found_title()}</h1>
      <p>{m.not_found_description()}</p>
    </div>
  )
}

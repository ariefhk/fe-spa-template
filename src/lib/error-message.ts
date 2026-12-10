import { ApiError } from "@/lib/api-client"
import { m } from "@/paraglide/messages"

export type ErrorKind = "network" | "server" | "client" | "unknown"

export type ErrorMessage = {
  kind: ErrorKind
  title: string
  description: string
}

/**
 * ─── getErrorMessage ─────────────────────────────────────────────────────────
 *
 * One place that turns any error into text for users.
 * - network: no response at all (offline, CORS, server down)
 * - server:  5xx, the backend failed; its own message is not shown
 * - client:  4xx, the backend's message is meant for users (e.g. "Invalid
 *            email or password"), so it is shown as is, untranslated
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function getErrorMessage(error: unknown): ErrorMessage {
  if (error instanceof ApiError) {
    if (error.status === undefined) {
      return {
        kind: "network",
        title: m.error_network_title(),
        description: m.error_network_description(),
      }
    }
    if (error.status >= 500) {
      return {
        kind: "server",
        title: m.error_server_title(),
        description: m.error_server_description(),
      }
    }
    return {
      kind: "client",
      title: m.error_client_title(),
      description: error.message,
    }
  }
  return {
    kind: "unknown",
    title: m.error_unknown_title(),
    description: m.error_unknown_description(),
  }
}

/**
 * ─── isServerOrNetworkError ──────────────────────────────────────────────────
 *
 * Errors worth a full-page error screen instead of an inline message.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const isServerOrNetworkError = (error: unknown) => {
  const { kind } = getErrorMessage(error)
  return kind === "server" || kind === "network"
}

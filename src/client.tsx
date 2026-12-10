import { StartClient } from "@tanstack/react-start/client"
import { StrictMode } from "react"
import { hydrateRoot } from "react-dom/client"

import { reportUncaughtError } from "@/lib/sentry"

/*
 * ─── Stale chunks after a deploy ─────────────────────────────────────────────
 *
 * A tab opened before a deploy still runs the old index.html, which points at
 * chunk files the deploy removed: the next lazy route fails to load. Vite
 * fires vite:preloadError then; reloading fetches the new index.html. At most
 * once a minute, so a chunk that is really missing can't cause a reload loop.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const RELOAD_KEY = "stale-chunk-reload-at"
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
  if (Date.now() - last < 60_000) return
  event.preventDefault()
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  window.location.reload()
})

hydrateRoot(
  document,
  <StrictMode>
    <StartClient />
  </StrictMode>,
  /*
   * ─── Uncaught errors ───────────────────────────────────────────────────────
   *
   * Errors no error boundary caught. Route errors are reported by ErrorPage.
   * ───────────────────────────────────────────────────────────────────────────
   */
  { onUncaughtError: reportUncaughtError }
)

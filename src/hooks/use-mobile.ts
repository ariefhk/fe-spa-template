import { useSyncExternalStore } from "react"

const MOBILE_BREAKPOINT = 768
const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(query)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

const getSnapshot = () => window.matchMedia(query).matches

/*
 * ─── Prerender fallback ──────────────────────────────────────────────────────
 *
 * No window during the build's shell prerender: assume desktop.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const getServerSnapshot = () => false

/**
 * ─── useIsMobile ─────────────────────────────────────────────────────────────
 *
 * True below 768px. Follows window resizes.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function useIsMobile() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

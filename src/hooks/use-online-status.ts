import { useSyncExternalStore } from "react"

const subscribe = (onChange: () => void) => {
  window.addEventListener("online", onChange)
  window.addEventListener("offline", onChange)
  return () => {
    window.removeEventListener("online", onChange)
    window.removeEventListener("offline", onChange)
  }
}

const getSnapshot = () => navigator.onLine

/*
 * ─── Prerender fallback ──────────────────────────────────────────────────────
 *
 * No browser during the build's shell prerender: assume online.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const getServerSnapshot = () => true

/**
 * ─── useOnlineStatus ─────────────────────────────────────────────────────────
 *
 * False while the browser has no network connection.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function useOnlineStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

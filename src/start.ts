import { createStart } from "@tanstack/react-start"

/**
 * ─── SPA mode ────────────────────────────────────────────────────────────────
 *
 * SPA: never run routes on the server. beforeLoad, loaders and components
 * run only in the browser, where localStorage exists. Without this,
 * `vite preview` (which uses the server build) would run the auth guards in
 * Node and fail with "localStorage is not defined".
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const startInstance = createStart(() => ({
  defaultSsr: false,
}))

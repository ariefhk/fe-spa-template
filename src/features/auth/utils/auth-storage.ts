/**
 * ─── Token storage ───────────────────────────────────────────────────────────
 *
 * Same key and plain-string format as care-admin-fe, so a token saved by one
 * app is readable by the other on the same origin.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const TOKEN_KEY = "nolimit_care_token"

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
  isLoggedIn: () => Boolean(localStorage.getItem(TOKEN_KEY)),
}

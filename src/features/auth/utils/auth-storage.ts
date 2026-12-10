/**
 * ─── Token storage ───────────────────────────────────────────────────────────
 *
 * The token is stored as a plain string. Change the key if another app on the
 * same origin must share (or must not share) the login.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const TOKEN_KEY = "auth_token"

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
  isLoggedIn: () => Boolean(localStorage.getItem(TOKEN_KEY)),
}

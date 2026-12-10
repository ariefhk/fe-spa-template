import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { loadEnv } from "vite"

import { envSchema, formatEnvError } from "../src/lib/env-schema.ts"
import { getRelease } from "./release.ts"

/*
 * ─── Post-build ──────────────────────────────────────────────────────────────
 *
 * Runs after `vite build` (build:dev, build:prod) on the prerendered shell,
 * dist/client/index.html, and adds two <meta> tags to its <head>:
 *
 * - Content-Security-Policy. The shell has inline scripts (TanStack's
 *   hydration data, scroll restoration) whose content changes every build,
 *   so their hashes can only be computed here. A <meta> CSP works on every
 *   host, including PM2 and Vercel, which can't compute it per build.
 *   frame-ancestors is ignored in a <meta>: the host headers set it.
 * - sentry-release, read by lib/sentry.ts. Kept out of the JS bundle on
 *   purpose: a release name in the code would change every chunk's hash on
 *   every commit and break browser caching.
 *
 * It also rewrites dist/client/manifest.json with VITE_APP_NAME
 * (public/manifest.json is the dev server's placeholder).
 *
 * Usage: node scripts/postbuild.ts <mode>
 * ─────────────────────────────────────────────────────────────────────────────
 */
const mode = process.argv[2]
if (!mode) throw new Error("Usage: node scripts/postbuild.ts <mode>")

const file = "dist/client/index.html"
const html = readFileSync(file, "utf8")

const parsed = envSchema.safeParse(loadEnv(mode, process.cwd(), "VITE_"))
if (!parsed.success) throw new Error(formatEnvError(parsed.error, mode))
const env = parsed.data

/*
 * ─── Inline script hashes ────────────────────────────────────────────────────
 *
 * Every <script> without src. The browser hashes the exact text between the
 * tags, so nothing here may trim or decode it.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const inlineScripts = [
  ...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g),
].map((match) => match[1] ?? "")
const scriptHashes = inlineScripts.map(
  (code) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`
)

/*
 * ─── Allowed connections ─────────────────────────────────────────────────────
 *
 * The API and, when Sentry is on, its ingest host. Origins only: a path in
 * connect-src would block the API's other paths.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const connectSrc = new Set(["'self'", new URL(env.VITE_API_URL).origin])
if (env.VITE_SENTRY_ENABLED && env.VITE_SENTRY_DSN) {
  connectSrc.add(new URL(env.VITE_SENTRY_DSN).origin)
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${scriptHashes.join(" ")}`,
  /*
   * ─── Inline styles ─────────────────────────────────────────────────────────
   *
   * Base UI and Motion position and animate elements with style attributes,
   * which no hash can cover.
   * ───────────────────────────────────────────────────────────────────────────
   */
  "style-src 'self' 'unsafe-inline'",
  /*
   * ─── Images ────────────────────────────────────────────────────────────────
   *
   * Any https host: user avatars come from URLs the backend returns.
   * ───────────────────────────────────────────────────────────────────────────
   */
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src ${[...connectSrc].join(" ")}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ")

const release = getRelease()
const tags = [
  `<meta http-equiv="Content-Security-Policy" content="${csp}"/>`,
  release ? `<meta name="sentry-release" content="${release}"/>` : "",
].join("")

/*
 * ─── Placement ───────────────────────────────────────────────────────────────
 *
 * Right after the charset <meta> (which must stay in the first 1024 bytes)
 * and before every script: a CSP <meta> only applies to elements after it.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const anchor = html.match(/<meta charSet="utf-8"\/>/i)?.[0] ?? "<head>"
if (!html.includes(anchor)) throw new Error(`No <head> in ${file}`)
writeFileSync(file, html.replace(anchor, `${anchor}${tags}`))

/*
 * ─── Web app manifest ────────────────────────────────────────────────────────
 *
 * Replaces the copy of public/manifest.json so the name follows
 * VITE_APP_NAME. Add 192 and 512 px PNG icons here (and to public/) if the
 * app should be installable.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const manifest = {
  name: env.VITE_APP_NAME,
  short_name: env.VITE_APP_NAME,
  icons: [
    {
      src: "/favicon.ico",
      sizes: "64x64 32x32 24x24 16x16",
      type: "image/x-icon",
    },
  ],
  start_url: "/",
  display: "standalone",
  theme_color: "#000000",
  background_color: "#ffffff",
}
writeFileSync(
  "dist/client/manifest.json",
  `${JSON.stringify(manifest, null, 2)}\n`
)

console.log(
  `postbuild: CSP with ${scriptHashes.length} inline script hashes${
    release ? `, release ${release}` : ", no release (not a git checkout)"
  }`
)

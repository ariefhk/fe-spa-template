import { readFileSync } from "node:fs"
import { gzipSync } from "node:zlib"

/*
 * ─── Startup bundle budget ───────────────────────────────────────────────────
 *
 * Sums the gzipped size of every JS and CSS file the shell (index.html) loads
 * before the first page shows, and fails over the budget. Lazy chunks
 * (Sentry, Shiki, routes not preloaded) don't count: they don't slow the
 * first load. Catches a large library imported statically by mistake, which
 * Vite's per-chunk warning doesn't.
 *
 * Raise a budget only on purpose, in the same commit as the code that needs
 * it. Run after a build: pnpm size.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const BUDGET_KB = { js: 250, css: 40 }

const root = "dist/client"
const html = readFileSync(`${root}/index.html`, "utf8")

const files = new Set(
  [...html.matchAll(/(?:href|src)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(
    (match) => match[1] ?? ""
  )
)

const totals = { js: 0, css: 0 }
const rows: [string, number][] = []
for (const file of files) {
  const size = gzipSync(readFileSync(`${root}${file}`)).length
  totals[file.endsWith(".css") ? "css" : "js"] += size
  rows.push([file, size])
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`
for (const [file, size] of rows.toSorted((a, b) => b[1] - a[1])) {
  console.log(`${kb(size).padStart(10)}  ${file}`)
}

let failed = false
for (const type of ["js", "css"] as const) {
  const over = totals[type] > BUDGET_KB[type] * 1024
  failed ||= over
  console.log(
    `${over ? "✗" : "✓"} startup ${type}: ${kb(totals[type])} gzip (budget ${BUDGET_KB[type]} kB)`
  )
}
if (failed) process.exit(1)

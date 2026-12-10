import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"

/*
 * ─── Static server ───────────────────────────────────────────────────────────
 *
 * Serves dist/client the way the hosts do: files as they are, every other
 * path gets index.html (SPA fallback), hashed assets cached for a year.
 * `vite preview` is not a substitute: TanStack Start's preview renders the
 * shell per request instead of serving the built index.html, so the CSP
 * <meta> written by scripts/postbuild.ts never reaches the browser there.
 * Used by the e2e tests; also handy to check a build locally.
 *
 * Usage: node scripts/serve-dist.ts [port]
 * ─────────────────────────────────────────────────────────────────────────────
 */
const root = "dist/client"
const port = Number(process.argv[2] ?? 4173)

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
}

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost")
  /*
   * ─── Path traversal ────────────────────────────────────────────────────────
   *
   * normalize() resolves "..", and the result must still be inside root.
   * ───────────────────────────────────────────────────────────────────────────
   */
  const requested = normalize(join(root, decodeURIComponent(pathname)))
  const isFile =
    requested.startsWith(normalize(root)) &&
    existsSync(requested) &&
    statSync(requested).isFile()
  const file = isFile ? requested : join(root, "index.html")
  if (!existsSync(file)) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" })
    res.end(`${file} not found: run pnpm build:dev or build:prod first.`)
    return
  }

  res.writeHead(200, {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    "Cache-Control": file.includes("/assets/")
      ? "public, max-age=31536000, immutable"
      : "no-cache",
  })
  createReadStream(file)
    .on("error", () => res.destroy())
    .pipe(res)
}).listen(port, () => {
  console.log(`Serving ${root} on http://localhost:${port}`)
})

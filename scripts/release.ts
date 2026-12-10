import { execSync } from "node:child_process"
import { readFileSync } from "node:fs"

/**
 * ─── getRelease ──────────────────────────────────────────────────────────────
 *
 * The Sentry release name for this build: "<package name>@<git commit>".
 * Hosts check out the repo without always keeping .git, so their own commit
 * variables come first (Netlify COMMIT_REF, Vercel VERCEL_GIT_COMMIT_SHA,
 * Cloudflare CF_PAGES_COMMIT_SHA, GitHub Actions GITHUB_SHA). SENTRY_RELEASE
 * overrides all of them. Undefined outside git with none of them set.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function getRelease(): string | undefined {
  if (process.env.SENTRY_RELEASE) return process.env.SENTRY_RELEASE

  const commit =
    process.env.COMMIT_REF ??
    process.env.VERCEL_GIT_COMMIT_SHA ??
    process.env.CF_PAGES_COMMIT_SHA ??
    process.env.GITHUB_SHA ??
    gitCommit()
  if (!commit) return undefined

  const { name } = JSON.parse(readFileSync("package.json", "utf8")) as {
    name: string
  }
  return `${name}@${commit.slice(0, 12)}`
}

function gitCommit() {
  try {
    return execSync("git rev-parse HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim()
  } catch {
    return undefined
  }
}

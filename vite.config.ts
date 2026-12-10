import { defineConfig, loadEnv } from "vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import babel from "@rolldown/plugin-babel"
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { paraglideVitePlugin } from "@inlang/paraglide-js"
import { sentryVitePlugin } from "@sentry/bundler-plugins/vite"

import { getRelease } from "./scripts/release.ts"
import { envSchema, formatEnvError } from "./src/lib/env-schema.ts"

/*
 * ─── Sentry source maps ──────────────────────────────────────────────────────
 *
 * Set SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT in CI (or your shell)
 * to upload source maps; without a token the plugin does nothing.
 *
 * Build-time only, never VITE_: the token can create releases in Sentry.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const uploadSourceMaps = Boolean(process.env.SENTRY_AUTH_TOKEN)

export default defineConfig(({ mode }) => {
  /*
   * ─── Env check ─────────────────────────────────────────────────────────────
   *
   * Same schema as src/env.ts, run before building. loadEnv also reads VITE_
   * variables from the shell, which is where Netlify and Vercel put them.
   * ───────────────────────────────────────────────────────────────────────────
   */
  const result = envSchema.safeParse(loadEnv(mode, process.cwd(), "VITE_"))
  if (!result.success) throw new Error(formatEnvError(result.error, mode))

  return {
    resolve: { tsconfigPaths: true },
    build: {
      /*
       * ─── Chunk size warning ────────────────────────────────────────────────
       *
       * In kB. Raised from Vite's 500 kB: the startup chunks are already split
       * (react, tanstack, env, api-client) and the big ones (Sentry, Shiki) are
       * lazy, so the warning only fires for a real regression.
       * ───────────────────────────────────────────────────────────────────────
       */
      chunkSizeWarningLimit: 5000,
      rolldownOptions: {
        output: {
          /*
           * ─── Vendor chunks ─────────────────────────────────────────────────
           *
           * Libraries every page needs get their own chunks: they change less
           * often than app code, so browsers keep them cached across deploys.
           * No catch-all node_modules group: it would pull lazily imported
           * libraries (Sentry, Shiki) back into the first download.
           * ───────────────────────────────────────────────────────────────────
           */
          codeSplitting: {
            /*
             * ─── Group dependencies ──────────────────────────────────────────
             *
             * By default a group also takes everything its modules import, and
             * TanStack Start's client entry imports the whole app.
             * ─────────────────────────────────────────────────────────────────
             */
            includeDependenciesRecursively: false,
            groups: [
              {
                name: "react",
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              },
              {
                name: "tanstack",
                test: /node_modules[\\/](@tanstack|seroval|seroval-plugins)[\\/]/,
              },
            ],
          },
        },
      },
    },
    plugins: [
      devtools(),
      /*
       * ─── i18n ──────────────────────────────────────────────────────────────
       *
       * i18n: compiles messages/{locale}.json into src/paraglide (generated,
       * gitignored). Whether switching is allowed is decided at runtime by
       * VITE_I18N_ENABLED, see lib/i18n.ts.
       * ───────────────────────────────────────────────────────────────────────
       */
      paraglideVitePlugin({
        project: "./project.inlang",
        outdir: "./src/paraglide",
        emitTsDeclarations: true,
        strategy: ["localStorage", "preferredLanguage", "baseLocale"],
      }),
      tailwindcss(),
      /*
       * ─── SPA mode ──────────────────────────────────────────────────────────
       *
       * SPA mode: no SSR at runtime. The build prerenders only the root shell
       * (dist/client/index.html); every route renders on the client.
       * ───────────────────────────────────────────────────────────────────────
       */
      tanstackStart({
        spa: { enabled: true, prerender: { outputPath: "/index.html" } },
      }),
      viteReact(),
      /*
       * ─── React Compiler ────────────────────────────────────────────────────
       *
       * Memoizes components and hooks at build time, so the app needs no
       * useMemo, useCallback or memo() by hand. Babel version: the Rust one
       * (viteReact({ compiler: true })) is still experimental.
       * ───────────────────────────────────────────────────────────────────────
       */
      babel({ presets: [reactCompilerPreset()] }),
      /*
       * ─── Sentry plugin ─────────────────────────────────────────────────────
       *
       * Must stay last. Builds hidden source maps, uploads them, and never
       * writes them to dist/, so the deployed site doesn't serve source code.
       * ───────────────────────────────────────────────────────────────────────
       */
      sentryVitePlugin({
        disable: !uploadSourceMaps,
        telemetry: false,
        sourcemaps: { delete: true },
        /*
         * ─── Release ─────────────────────────────────────────────────────────
         *
         * Same name scripts/postbuild.ts writes into index.html, where
         * lib/sentry.ts reads it. Not injected into the bundle: it changes
         * every commit and would give every chunk a new hash.
         * ─────────────────────────────────────────────────────────────────────
         */
        release: { name: getRelease(), inject: false },
      }),
    ],
  }
})

# fe-spa-template

TanStack Start in **SPA mode** (no SSR, client-rendered like plain React) with shadcn/ui on **Base UI**, zod (forms, env), axios + TanStack Query, Motion, oxlint and oxfmt. Package manager: **pnpm**.

Coding rules for AI agents (and a good summary for people) live in [`AGENTS.md`](AGENTS.md). Claude Code reads it through `CLAUDE.md`; Codex, Cursor and Copilot read `AGENTS.md` directly.

## Setup

```bash
nvm use           # Node 22 (.nvmrc); package.json requires >= 22.18
corepack enable   # once per machine: uses the pnpm version pinned in package.json
pnpm install
cp .env.development.example .env.development   # then fill in the values
pnpm dev   # uses the dev backend from .env.development
```

Node 22.18 or newer is needed because the build scripts in `scripts/` are TypeScript run directly by Node.

## Environments

| File                     | Used by                     | In git |
| ------------------------ | --------------------------- | ------ |
| `.env.development`       | `pnpm dev`, `build:dev`     | no     |
| `.env.production`        | `build:prod`                | no     |
| `.env.development.local` | same as above, wins over it | no     |
| `.env.production.local`  | same as above, wins over it | no     |

- Values are validated by zod in [`src/env.ts`](src/env.ts); import `env` from `@/env` instead of reading `import.meta.env`.
- Everything is baked into the bundle at build time and visible in the browser: no secrets.
- To hit a local backend, create `.env.development.local` with `VITE_API_URL=http://localhost:5656`. A plain `.env.local` does **not** work: Vite ranks `.env.development` above it.
- `.env.development.local` also applies to `build:dev` on your machine, so local dev builds point at localhost. CI has no `.local` files.
- New variable: add it to both env files, both `.example` files, the schema in `src/lib/env-schema.ts`, and the host's env settings (Netlify / Vercel). The build checks the same schema, so a missing value stops the build.

## Scripts

| Script                         | What it does                                                            |
| ------------------------------ | ----------------------------------------------------------------------- |
| `pnpm dev`                     | Dev server                                                              |
| `pnpm build:dev`               | Build with `.env.development` into `dist/client`                        |
| `pnpm build:prod`              | Build with `.env.production` into `dist/client`                         |
| `pnpm preview:dev` / `:prod`   | Build, then serve `dist/client` like a static host (`serve:dist`)       |
| `pnpm serve:dist`              | Serve the last build on :4173 with SPA fallback (no rebuild)            |
| `pnpm size`                    | Check the startup bundle against its budget (after a build)             |
| `pnpm test` / `test:watch`     | Unit and component tests (Vitest, jsdom)                                |
| `pnpm test:e2e`                | End-to-end tests (Playwright) against a fresh `build:dev`               |
| `pnpm typecheck`               | `i18n:compile`, then `tsc --noEmit` (the Vite build does not typecheck) |
| `pnpm i18n:compile`            | Generate `src/paraglide` from `messages/` (dev and build do it too)     |
| `pnpm lint` / `lint:fix`       | oxlint                                                                  |
| `pnpm format` / `format:check` | oxfmt (also sorts Tailwind classes)                                     |

The pre-commit hook runs lint-staged, `typecheck`, `test`, `build:prod` and `size`. `test:e2e` is too slow for it: run it before opening a PR that touches routing, auth, layouts or the build.

`build:dev` and `build:prod` run [`scripts/postbuild.ts`](scripts/postbuild.ts) after Vite: it adds the Content-Security-Policy and the Sentry release to `dist/client/index.html` and writes `manifest.json` with `VITE_APP_NAME`. A host must run the `pnpm` script, not `vite build` directly.

## Tests

| Kind                   | Tool                                | Where                           | Runs against                               |
| ---------------------- | ----------------------------------- | ------------------------------- | ------------------------------------------ |
| Unit, component        | Vitest + Testing Library (jsdom)    | `*.test.ts(x)` next to the code | source, API mocked with `vi.mock`          |
| End-to-end, a11y (axe) | Playwright + `@axe-core/playwright` | [`e2e/`](e2e)                   | a real build, API mocked with `page.route` |

- Unit tests get fixed env values from [`vitest.config.ts`](vitest.config.ts) and run in English ([`vitest.setup.ts`](vitest.setup.ts)), so they don't depend on your `.env` files or machine language. See [`login-form.test.tsx`](src/features/auth/components/login-form.test.tsx) for a component that needs a router and Query.
- E2E builds with env from [`playwright.config.ts`](playwright.config.ts) and serves `dist/client` with [`scripts/serve-dist.ts`](scripts/serve-dist.ts), the way a static host does. Not `vite preview`: TanStack Start's preview renders the shell per request, so the built `index.html` (and its CSP) never reaches the browser there.
- Every e2e test fails on any browser console error: CSP violations, hydration errors and failed chunk loads all show up there. A test that expects one removes it with `expectConsoleError()`.
- First run on a machine: `pnpm exec playwright install chromium`.

## Deploying

`pnpm build:dev` / `build:prod` output a plain static site in `dist/client` (`index.html` + `assets/`).
No Node server is needed at runtime; ignore `dist/server`, which is only used during the build.

Two rules for any host:

1. **SPA fallback**: every path that isn't a file must return `index.html`, or refreshing `/users/123` gives a 404.
2. **Env is baked in at build time**: use `build:dev` for the development server and `build:prod` for production. Changing env needs a rebuild, not a restart.

Try the production build locally:

```bash
pnpm preview:prod   # build:prod, then serve dist/client on :4173
```

### Security headers and caching

| What                                                                    | Where it's set                                      | Why                                                                     |
| ----------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------- |
| CSP: scripts, connections, styles, ...                                  | `<meta>` in `index.html`, by `scripts/postbuild.ts` | Inline scripts change every build, so their hashes are computed there   |
| `frame-ancestors 'none'`, `X-Frame-Options: DENY`                       | host headers                                        | No other site may frame the app (clickjacking); a `<meta>` can't set it |
| `X-Content-Type-Options`, `Referrer-Policy`, HSTS, `Permissions-Policy` | host headers                                        | Standard hardening                                                      |
| `index.html`: revalidate on every load                                  | Netlify and Vercel default; nginx below             | A deploy must reach open tabs                                           |
| `assets/*`: cached for a year                                           | host headers                                        | File names are content hashes                                           |

- The CSP allows `connect-src` to `'self'`, the origin of `VITE_API_URL` and, when Sentry is on, the DSN's origin. A new external service (analytics, maps, a second API) must be added in `scripts/postbuild.ts`, or the browser blocks it.
- Dev (`pnpm dev`) has no CSP. Check a change against it with `pnpm preview:dev` or `pnpm test:e2e`.
- After a deploy, a tab still running the old `index.html` asks for chunks that no longer exist. [`client.tsx`](src/client.tsx) reloads the page once when that happens (`vite:preloadError`).
- PM2's static server can't set headers: in production put nginx (below) in front of it, or serve `dist/client` from nginx directly.

### PM2 (same server setup as care-admin-be)

[`ecosystem.config.cjs`](ecosystem.config.cjs) serves `dist/client` with PM2's built-in static server, with SPA fallback on. It needs no extra dependencies, only `pm2` installed globally on the server.

```bash
pnpm install --frozen-lockfile
pnpm build:prod          # or build:dev on the development server
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup     # once per server, survives reboots
```

- Default port is `4000`. Override per server: `PORT=4001 APP_NAME=fe-spa-template-dev pm2 start ecosystem.config.cjs`.
- Redeploying only needs a new build (or rsync a new `dist/client`): files are read from disk on every request, so no restart is needed.
- Put nginx in front for TLS and gzip, proxying to `127.0.0.1:4000`, or serve `dist/client` from nginx directly and skip PM2.

### nginx

```nginx
# /etc/nginx/snippets/security-headers.conf
# The CSP for scripts is a <meta> in index.html; this one only adds
# frame-ancestors. "always" also covers error responses.
add_header Content-Security-Policy "frame-ancestors 'none'" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Strict-Transport-Security "max-age=31536000" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
```

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;

  location /assets/ {
    include snippets/security-headers.conf;
    add_header Cache-Control "public, max-age=31536000, immutable";
  }

  location / {
    include snippets/security-headers.conf;
    add_header Cache-Control "no-cache";
    try_files $uri /index.html;
  }
}
```

The snippet is included in each `location` because nginx drops server-level `add_header` lines in any location that has its own.

### Docker

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG APP_ENV=prod
RUN pnpm build:${APP_ENV}

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/client /usr/share/nginx/html
```

```bash
docker build --build-arg APP_ENV=dev -t fe-spa-template:dev .   # or APP_ENV=prod
docker run -p 8080:80 fe-spa-template
```

### Netlify / Vercel

Config is in the repo, nothing to set in the dashboard except env:

- [`netlify.toml`](netlify.toml): production deploys run `build:prod`, deploy previews and branch deploys run `build:dev`. Publishes `dist/client` with the SPA fallback and long caching for `assets/`.
- [`vercel.json`](vercel.json): production runs `build:prod`, previews run `build:dev` (by `VERCEL_ENV`). Framework preset is off (`"framework": null`) so Vercel doesn't treat it as an SSR TanStack Start app.

**Env:** `.env.development` and `.env.production` are gitignored, so the host doesn't have them. Add every `VITE_` variable from them (including `VITE_APP_NAME`) in the host's environment variables (Netlify: Site configuration → Environment variables; Vercel: Settings → Environment Variables), with separate values for production and preview. The build stops with a list of what's missing instead of deploying a broken app. For Sentry source maps also add `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` there (see "Source maps").

### Cloudflare Pages

Build command `pnpm build:prod`, output directory `dist/client`, env as above. The SPA fallback is automatic (there is no `404.html`).

## Structure

```text
src/
  routes/                  file-based routes, kept thin: they wire a URL to a page
    __root.tsx             <html> shell only
    $.tsx                  404 for unknown URLs
    _public.tsx            layout + no guard        → _public/csat.tsx  = /csat
    _auth.tsx              guard: logged-out only   → _auth/login.tsx   = /login
    _app.tsx               guard: logged-in only    → _app/index.tsx    = /
  components/
    shadcn/                shadcn components from `pnpm dlx shadcn add` (generated, not linted)
    layouts/               public-layout, auth-layout, app-layout (each renders <Outlet />)
    pages/                 one folder per screen, rendered by a route:
                           <group>/<name>-page/{<name>-page.tsx, index.ts, _components/}
      admin/               logged-in pages      (routes/_app/*)
      public/              open to everyone     (routes/_public/*)
      auth/                login, signup, ...   (routes/_auth/*)
      error/               error page, 404      (router default + routes/$.tsx)
    common/                shared custom components (page-loader, page-transition, field-error, motion-provider, network-banner, responsive-dialog)
  features/<name>/         one folder per feature (see below)
  hooks/                   shared hooks
  lib/api-client.ts        axios instance + `request<T>(config)`
  lib/motion.ts            shared animation durations and easing
  lib/react-query.ts       QueryClient defaults + QueryConfig / MutationConfig types
  lib/api-response.ts      `ApiResponse<T>` type for the backend's `{ statusCode, message, payload }`
  env.ts                   zod-validated env (dev/prod)
```

### Features

Each feature keeps everything it owns in one folder, e.g. `features/auth/`:

```text
features/auth/
  api/          one file per endpoint: request function + its Query hook
  components/   login-form.tsx: UI used only by this feature
  hooks/        use-logout.ts
  utils/        auth-storage.ts, redirect.ts
  auth.shared.type.ts  types used across the feature (User, MeResponse, AuthSearch)
  login.type.ts        one file per use case: login schema + LoginInput, LoginResponse
```

Pages in `components/pages/` compose feature components; a feature never imports another feature's internals.

Type files: `<feature>.shared.type.ts` for types the whole feature uses, `<use-case>.type.ts` for one flow (its zod input schema and request/response types). API responses are plain types, zod is only for input the app validates.

### File size

No file may exceed **500 lines of code** (blank lines and comments not counted). `pnpm lint` enforces it (`max-lines` in `.oxlintrc.json`), so the editor, the pre-commit hook and CI all catch it. When a file grows past it, split by responsibility: a component's subparts into their own files, helpers into `utils/`, types into `*.type.ts`. Generated shadcn components are excluded (`shadcn/sidebar.tsx` is 721 lines).

### Route groups

Folders and files starting with `_` are layout routes: they add a layout and a guard but nothing to the URL.

- **Public page:** add a file under `routes/_public/`.
- **Login, signup, forgot password:** add under `routes/_auth/`. Logged-in users are sent to `?redirect=` (or `/`).
- **Anything behind login:** add under `routes/_app/`. Logged-out users are sent to `/login?redirect=<where they were>` and come back after logging in.

Auth is a bearer token in localStorage (`nolimit_care_token`, same key and format as care-admin-fe), in [`features/auth/utils/auth-storage.ts`](src/features/auth/utils/auth-storage.ts). The axios client sends it as `Authorization: Bearer`, and on a 401 from any request except `/auth/*` it clears the token and goes to the login page.

Unknown URLs are handled by the catch-all route `routes/$.tsx`, not only the root's `notFoundComponent`. In SPA mode the first render must show the same loading screen as the prerendered shell, and only lazily loaded routes do that; the root `notFoundComponent` would cause a hydration error on a refresh of an unknown URL.

A route only connects a URL to a page:

```tsx
// src/routes/_app/index.tsx
export const Route = createFileRoute("/_app/")({ component: HomePage })
```

## Calling the API

Responses are **plain TypeScript types, not zod**: the backend's response shapes change often, and a runtime check would break pages on every change. Describe the response in the feature's `*.type.ts` and pass it to `request<T>`. HTTP errors become `ApiError` with `status` and `data`. Zod is used for what this app controls: form input and env.

Every `*.api.ts` file holds one endpoint: the request function and its TanStack Query hook.

- **Reads (GET):** export `xxxQueryKey`, `xxxQueryOptions()` and `useXxx()` (`useQuery`). Loaders reuse the options; mutations use the key to refresh the data.
- **Writes (POST/PUT/PATCH/DELETE):** export `useXxx()` (`useMutation`).

Both hooks accept extra options (`enabled`, `onSuccess`, ...) typed by `QueryConfig` / `MutationConfig` from `lib/react-query.ts`. Errors are typed as `ApiError` everywhere.

```ts
// src/features/users/users.type.ts
import type { ApiResponse } from "@/lib/api-response"

export type User = { id: string; name: string }
export type GetUsersResponse = ApiResponse<User[]>
export type CreateUserInput = { name: string }
```

```ts
// src/features/users/api/get-users.api.ts  (query)
import { queryOptions, useQuery } from "@tanstack/react-query"

export const getUsers = () =>
  request<GetUsersResponse>({ method: "GET", url: "/users" })

export const usersQueryKey = ["users"] as const

export const usersQueryOptions = () =>
  queryOptions({ queryKey: usersQueryKey, queryFn: getUsers })

export const useUsers = (config?: QueryConfig<typeof usersQueryOptions>) =>
  useQuery({ ...usersQueryOptions(), ...config })
```

```ts
// src/features/users/api/create-user.api.ts  (mutation)
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usersQueryKey } from "@/features/users/api/get-users.api"

export const createUser = (input: CreateUserInput) =>
  request<ApiResponse<User>>({ method: "POST", url: "/users", data: input })

export const useCreateUser = (config?: MutationConfig<typeof createUser>) => {
  const queryClient = useQueryClient()
  return useMutation({
    ...config,
    mutationFn: createUser,
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: usersQueryKey })
      return config?.onSuccess?.(...args)
    },
  })
}
```

```tsx
// in a component
const { data, isPending } = useUsers()
const createUser = useCreateUser({ onSuccess: () => toast("Saved") })
createUser.mutate({ name: "Rina" })

// optional: start fetching before the page renders, in the route
export const Route = createFileRoute("/_app/users")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(usersQueryOptions()),
  component: UsersPage,
})
```

Real examples: [`login.api.ts`](src/features/auth/api/login.api.ts) (mutation) and [`get-me.api.ts`](src/features/auth/api/get-me.api.ts) (query).

## i18n

[Paraglide JS](https://paraglidejs.com) compiles `messages/{locale}.json` into typed functions in `src/paraglide` (generated, gitignored). Locales are `id` (base) and `en`, set in [`project.inlang/settings.json`](project.inlang/settings.json).

```tsx
import { m } from "@/paraglide/messages"

;<h1>{m.home_title()}</h1>
```

- `VITE_I18N_ENABLED=true`: the locale comes from the user's choice (localStorage), then the browser language, then `id`. `LocaleSwitcher` in the layouts changes it and reloads the page.
- `VITE_I18N_ENABLED=false`: always `id`, and `LocaleSwitcher` renders nothing. See [`lib/i18n.ts`](src/lib/i18n.ts).
- New text: add the key to **both** `messages/id.json` and `messages/en.json`. Keys are snake_case, prefixed by screen or `common_`.
- Backend messages (4xx `message`) are shown as the backend sends them, untranslated.
- The prerendered shell (`PageLoader`, `__root.tsx`) is built in the base locale. Visible text there breaks hydration for users in another locale, so it has none.

## Errors

| Error                              | Where it shows                                 | Message                                              |
| ---------------------------------- | ---------------------------------------------- | ---------------------------------------------------- |
| 5xx from a query (GET)             | full-page error screen, after 2 retries        | "Server error"                                       |
| No response (offline, server down) | full-page error screen                         | "Can't reach the server"                             |
| 4xx from a query                   | `query.error` in the component, shown inline   | backend's `message`                                  |
| Any error from a mutation          | where the mutation is called (e.g. login form) | 5xx/network: friendly text, 4xx: backend's `message` |
| Crash in a component or loader     | full-page error screen                         | "Something went wrong"                               |

- [`lib/error-message.ts`](src/lib/error-message.ts) turns any error into user text. Use `getErrorMessage(error)` instead of reading `error.message`: for 5xx the backend's message is internal (stack traces, SQL errors) and is never shown.
- [`components/pages/error/error-page/error-page.tsx`](src/components/pages/error/error-page/error-page.tsx) is the router's `defaultErrorComponent`. "Try again" refetches failed queries and reruns loaders. In development builds it also shows the stack trace.
- A query that should handle its own 5xx inline can opt out: `useXxx({ throwOnError: false })`.
- A route can have its own error screen: `errorComponent` on that route.

## Error reporting (Sentry)

Off by default. Turn it on per environment:

```bash
VITE_SENTRY_ENABLED=true
VITE_SENTRY_DSN=https://<key>@o<org>.ingest.sentry.io/<project>   # public, send-only
VITE_SENTRY_TRACES_SAMPLE_RATE=0.1                                # 0 = errors only
```

Everything lives in [`src/lib/sentry.ts`](src/lib/sentry.ts):

- Sent: route errors (`ErrorPage`), uncaught React errors, mutation errors, unhandled errors in the browser, and page-load/navigation traces at the sample rate. `environment` is `VITE_APP_ENV`.
- Dropped: 4xx `ApiError`s (the UI already shows them) and network errors (the user's connection).
- Personal data: only the user id plus `role` / `organization_id` tags, set in the app layout and cleared on logout. Cookies, headers and request bodies are not collected.
- **Release:** each event carries `<package name>@<git commit>`, so it points at the deploy it came from. [`scripts/release.ts`](scripts/release.ts) reads the commit from the host (Netlify, Vercel, Cloudflare Pages, GitHub Actions) or `git`; `SENTRY_RELEASE` overrides it. It is a `<meta>` in `index.html`, not in the JS: a value that changes every commit would change every chunk's hash and throw away users' browser cache.
- **Web vitals:** LCP, CLS and INP come with page-load traces, so they are recorded for the `VITE_SENTRY_TRACES_SAMPLE_RATE` share of page loads (0 = none). See Sentry → Insights → Web Vitals.
- The SDK is a separate chunk loaded with `import()` only when `VITE_SENTRY_ENABLED=true`. Calls made while it loads are queued; errors thrown before it finishes loading (the first moments of a page load) are not caught by its global handlers.

### Source maps

So stack traces in Sentry point at the original code, set these **in CI** (or your shell) before `build:dev` / `build:prod`:

```bash
SENTRY_AUTH_TOKEN=sntrys_...   # secret: never in a .env file or a VITE_ variable
SENTRY_ORG=<org-slug>
SENTRY_PROJECT=<project-slug>
```

The Sentry plugin in [`vite.config.ts`](vite.config.ts) then builds hidden source maps, uploads them and never writes them to `dist/`, so the deployed site doesn't serve source code. Without `SENTRY_AUTH_TOKEN` it does nothing. A failed upload logs an error but does not fail the build.

The pre-commit hook runs `build:prod`: if your shell has `SENTRY_AUTH_TOKEN` set, every commit uploads source maps. Set it only in CI.

## React Compiler

[`vite.config.ts`](vite.config.ts) runs the [React Compiler](https://react.dev/learn/react-compiler) through Babel (`@rolldown/plugin-babel` + `reactCompilerPreset`). It memoizes components and hooks at build time, so `useMemo`, `useCallback` and `memo()` aren't needed for performance. A component can opt out with `"use no memo"` as its first line. The Rust compiler (`viteReact({ compiler: true })`) is faster but still experimental.

## Motion

Animations use [Motion](https://motion.dev) and mark a change, nothing else: no loops, no decoration.

| Where                                          | What                                                              | Why                                                                    |
| ---------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Every layout's `<Outlet />` (`PageTransition`) | page fades in and rises 6px, 200ms                                | shows that the page changed; the header stays still                    |
| Form errors (`FieldError`)                     | message grows in, 150ms                                           | draws the eye to the new error, content below moves instead of jumping |
| Network banner (`NetworkBanner`)               | slides down from the top while offline, then "Back online" for 3s | the connection state changed; overlays the page so nothing moves       |

- Use `import * as m from "motion/react-m"` and `<m.div>`, not `motion.div`. `MotionProvider` loads the small feature bundle (`LazyMotion`, ~5 kB) in strict mode, so `motion.div` throws.
- Take durations and easing from `lib/motion.ts` so every animation feels the same.
- Users with "reduce motion" turned on in their OS get fades only, no movement (`reducedMotion="user"`).
- Enter animations only on pages: leaving a page never waits for an exit animation.

## Components

All shadcn components (Base UI) are installed in `src/components/shadcn/`. Add or update one with:

```bash
pnpm dlx shadcn@latest add dialog
```

### Modals: `ResponsiveDialog`

Use [`components/common/responsive-dialog.tsx`](src/components/common/responsive-dialog.tsx) for every modal: a **dialog on desktop and tablet**, a **bottom drawer on phones** (< 768px, same breakpoint as `useIsMobile`). The parts mirror shadcn's Dialog:

```tsx
<ResponsiveDialog>
  <ResponsiveDialogTrigger render={<Button />}>Edit</ResponsiveDialogTrigger>
  <ResponsiveDialogContent>
    <ResponsiveDialogHeader>
      <ResponsiveDialogTitle>Edit profile</ResponsiveDialogTitle>
      <ResponsiveDialogDescription>
        Change your name.
      </ResponsiveDialogDescription>
    </ResponsiveDialogHeader>
    {/* body */}
    <ResponsiveDialogFooter>
      <ResponsiveDialogClose render={<Button variant="outline" />}>
        Cancel
      </ResponsiveDialogClose>
      <Button>Save</Button>
    </ResponsiveDialogFooter>
  </ResponsiveDialogContent>
</ResponsiveDialog>
```

Controlled: `<ResponsiveDialog open={open} onOpenChange={setOpen}>`. Use shadcn `Dialog` or `Drawer` directly only when the same one is wanted on every screen size.

import type { QueryClient } from "@tanstack/react-query"
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"

import { NotFoundPage } from "@/components/pages/error/not-found-page"
import { env } from "@/env"
import { baseLocale } from "@/paraglide/runtime"

import appCss from "../styles.css?url"

export type RouterContext = { queryClient: QueryClient }

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: env.appName,
      },
      /*
       * ─── Search engines ────────────────────────────────────────────────────
       *
       * Admin app: keep every page out of search results (robots.txt only
       * stops crawling, not indexing of linked URLs).
       * ───────────────────────────────────────────────────────────────────────
       */
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "icon",
        href: "/favicon.ico",
      },
      {
        rel: "manifest",
        href: "/manifest.json",
      },
    ],
  }),
  notFoundComponent: NotFoundPage,
  shellComponent: RootDocument,
})

interface RootDocumentProps {
  children: React.ReactNode
}
function RootDocument({ children }: RootDocumentProps) {
  return (
    /*
     * ─── Document language ───────────────────────────────────────────────────
     *
     * The shell is prerendered at build time, so it can only know the base
     * locale; initI18n() sets the user's locale on the client.
     * ─────────────────────────────────────────────────────────────────────────
     */
    <html lang={baseLocale} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            {
              name: "Tanstack Query",
              render: <ReactQueryDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}

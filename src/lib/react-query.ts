import {
  MutationCache,
  QueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query"

import { ApiError } from "@/lib/api-client"
import { isServerOrNetworkError } from "@/lib/error-message"
import { captureException } from "@/lib/sentry"

// oxlint-disable-next-line typescript/no-explicit-any
type AnyAsyncFn = (...args: any[]) => Promise<unknown>

/**
 * ─── QueryConfig ─────────────────────────────────────────────────────────────
 *
 * Extra options a `useXxx` query hook accepts, e.g. `useMe({ enabled })`.
 * Typed from the api file's `xxxQueryOptions` factory; queryKey and queryFn
 * come from that factory and can't be overridden.
 * ─────────────────────────────────────────────────────────────────────────────
 */
// oxlint-disable-next-line typescript/no-explicit-any
export type QueryConfig<TOptionsFn extends (...args: any[]) => object> = Omit<
  ReturnType<TOptionsFn>,
  "queryKey" | "queryFn"
>

/**
 * ─── MutationConfig ──────────────────────────────────────────────────────────
 *
 * Extra options a `useXxx` mutation hook accepts, e.g.
 * `useLogin({ onSuccess })`. Typed from the request function itself.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type MutationConfig<TFn extends AnyAsyncFn> = Omit<
  UseMutationOptions<Awaited<ReturnType<TFn>>, ApiError, Parameters<TFn>[0]>,
  "mutationFn"
>

export function createQueryClient() {
  return new QueryClient({
    /*
     * ─── Mutation errors ─────────────────────────────────────────────────────
     *
     * Mutation errors are shown where they happen, not on the error page, so
     * report them here. Expected ones (4xx, offline) are dropped in lib/sentry.
     * ─────────────────────────────────────────────────────────────────────────
     */
    mutationCache: new MutationCache({
      onError: (error) => captureException(error),
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        /*
         * ─── Retry ───────────────────────────────────────────────────────────
         *
         * Client errors (4xx) won't succeed on retry; network and 5xx might.
         * ─────────────────────────────────────────────────────────────────────
         */
        retry: (failureCount, error) =>
          failureCount < 2 &&
          !(error instanceof ApiError && error.status && error.status < 500),
        /*
         * ─── Error page ──────────────────────────────────────────────────────
         *
         * 5xx and network errors (after retries) go to the route's error
         * page (components/pages/error/error-page/error-page.tsx). 4xx stay in `query.error`
         * for the component to show inline.
         * ─────────────────────────────────────────────────────────────────────
         */
        throwOnError: isServerOrNetworkError,
      },
      mutations: { retry: false },
    },
  })
}

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ApiError
  }
}

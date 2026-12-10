import { queryOptions, useQuery } from "@tanstack/react-query"

import type { MeResponse } from "@/features/auth/auth.shared.type"
import { request } from "@/lib/api-client"
import type { QueryConfig } from "@/lib/react-query"

export const getMe = () =>
  request<MeResponse>({ method: "GET", url: "/user/me" })

/**
 * ─── Me query key ────────────────────────────────────────────────────────────
 *
 * Use it to refresh or update the cached user from anywhere, e.g. after
 * editing the profile: `queryClient.invalidateQueries({ queryKey: meQueryKey })`.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const meQueryKey = ["auth", "me"] as const

/**
 * ─── Me query options ────────────────────────────────────────────────────────
 *
 * Also usable in a route loader: `queryClient.ensureQueryData(meQueryOptions())`.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const meQueryOptions = () =>
  queryOptions({ queryKey: meQueryKey, queryFn: getMe })

export const useMe = (config?: QueryConfig<typeof meQueryOptions>) =>
  useQuery({ ...meQueryOptions(), ...config })

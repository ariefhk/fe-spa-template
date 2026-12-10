import { create, isAxiosError, type AxiosRequestConfig } from "axios"

import { env } from "@/env"
import { authStorage } from "@/features/auth/utils/auth-storage"

export const apiClient = create({
  baseURL: env.apiUrl,
  headers: { "Content-Type": "application/json" },
})

export class ApiError extends Error {
  readonly status: number | undefined
  readonly data: unknown

  constructor(message: string, status?: number, data?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

apiClient.interceptors.request.use((config) => {
  const token = authStorage.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error)) {
      /*
       * ─── Expired session ───────────────────────────────────────────────────
       *
       * Expired or invalid session: drop the token and go to the login page,
       * unless this request was the login itself (wrong password is also 401).
       * ───────────────────────────────────────────────────────────────────────
       */
      if (
        error.response?.status === 401 &&
        authStorage.getToken() &&
        !error.config?.url?.startsWith("/auth/")
      ) {
        authStorage.clearToken()
        const redirect = window.location.pathname + window.location.search
        window.location.assign(
          `/login?redirect=${encodeURIComponent(redirect)}`
        )
      }
      const data: unknown = error.response?.data
      const message =
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
          ? data.message
          : error.message
      return Promise.reject(new ApiError(message, error.response?.status, data))
    }
    return Promise.reject(error)
  }
)

/**
 * ─── request ─────────────────────────────────────────────────────────────────
 *
 * Sends a request and returns the response body typed as `TResponse`.
 * The type is not checked at runtime: the backend's response shapes change
 * often, so they are plain TypeScript types (see `ApiResponse`).
 * ─────────────────────────────────────────────────────────────────────────────
 */
export async function request<TResponse>(
  config: AxiosRequestConfig
): Promise<TResponse> {
  const { data } = await apiClient.request<TResponse>(config)
  return data
}

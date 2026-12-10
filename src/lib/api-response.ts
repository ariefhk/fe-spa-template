/**
 * ─── ApiResponse ─────────────────────────────────────────────────────────────
 *
 * Envelope every backend response is wrapped in: the data is in `payload`.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type ApiResponse<TPayload> = {
  statusCode: number
  message?: string
  payload: TPayload
}

/**
 * ─── ApiResponse ─────────────────────────────────────────────────────────────
 *
 * Envelope every care-admin-be response is wrapped in: the data is in `payload`.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type ApiResponse<TPayload> = {
  statusCode: number
  message?: string
  payload: TPayload
}

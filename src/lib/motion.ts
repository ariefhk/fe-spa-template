/**
 * ─── Motion values ───────────────────────────────────────────────────────────
 *
 * Shared motion values, so every animation in the app feels the same.
 * Keep motion short and purposeful: it marks a change (new page, new error),
 * it never loops or decorates.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const ease = {
  /**
   * ─── Ease out ──────────────────────────────────────────────────────────────
   *
   * Things appearing: fast start, gentle stop.
   * ───────────────────────────────────────────────────────────────────────────
   */
  out: [0.22, 1, 0.36, 1],
} as const

export const duration = {
  /**
   * ─── Fast duration ─────────────────────────────────────────────────────────
   *
   * Small UI feedback: errors, toggles.
   * ───────────────────────────────────────────────────────────────────────────
   */
  fast: 0.15,
  /**
   * ─── Base duration ─────────────────────────────────────────────────────────
   *
   * Page and panel changes.
   * ───────────────────────────────────────────────────────────────────────────
   */
  base: 0.2,
} as const

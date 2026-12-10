import { AnimatePresence } from "motion/react"
import * as m from "motion/react-m"

import { duration, ease } from "@/lib/motion"

/**
 * ─── FieldError ──────────────────────────────────────────────────────────────
 *
 * Validation or request error under a field or form. Grows in instead of
 * popping, so the eye catches the new message and the layout below moves
 * smoothly rather than jumping.
 * ─────────────────────────────────────────────────────────────────────────────
 */
interface FieldErrorProps {
  message: string | undefined
  id?: string
  role?: "alert"
}
export function FieldError({ message, id, role }: FieldErrorProps) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <m.p
          key="error"
          id={id}
          role={role}
          className="overflow-hidden text-sm text-destructive"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: duration.fast, ease: ease.out }}
        >
          {message}
        </m.p>
      )}
    </AnimatePresence>
  )
}

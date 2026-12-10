import { useRouterState } from "@tanstack/react-router"
import * as m from "motion/react-m"
import type { ReactNode } from "react"

import { duration, ease } from "@/lib/motion"

/**
 * ─── PageTransition ──────────────────────────────────────────────────────────
 *
 * Fades the page in on every navigation, so the change of page registers.
 * Enter only, no exit animation: leaving a page should never wait.
 * ─────────────────────────────────────────────────────────────────────────────
 */
interface PageTransitionProps {
  children: ReactNode
  className?: string
}
export function PageTransition({ children, className }: PageTransitionProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <m.div
      key={pathname}
      className={className}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.base, ease: ease.out }}
    >
      {children}
    </m.div>
  )
}

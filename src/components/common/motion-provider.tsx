import { LazyMotion, MotionConfig } from "motion/react"
import type { ReactNode } from "react"

const loadFeatures = () =>
  import("@/lib/motion-features").then((mod) => mod.domAnimation)

/**
 * ─── MotionProvider ──────────────────────────────────────────────────────────
 *
 * - LazyMotion + `m` components: ~5 kB of animation code up front; the
 *   features load in their own chunk after the first render, and animations
 *   start once they arrive.
 *   `strict` makes a stray `motion.div` an error, so the saving can't regress.
 *   Use `import * as m from "motion/react-m"` and `<m.div>`.
 * - reducedMotion="user": with the OS "reduce motion" setting on, movement
 *   and layout animations are skipped; fades still run.
 * ─────────────────────────────────────────────────────────────────────────────
 */
interface MotionProviderProps {
  children: ReactNode
}
export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}

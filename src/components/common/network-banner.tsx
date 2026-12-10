import { Wifi, WifiOff } from "lucide-react"
import { AnimatePresence } from "motion/react"
import * as m from "motion/react-m"
import { useEffect, useState } from "react"

import { useOnlineStatus } from "@/hooks/use-online-status"
import { duration, ease } from "@/lib/motion"
import { m as msg } from "@/paraglide/messages"

const BACK_ONLINE_MS = 3000

/**
 * ─── NetworkBanner ───────────────────────────────────────────────────────────
 *
 * Slim bar at the top of every page while the connection is down, then a
 * short "Back online" confirmation. Overlays the page instead of pushing it
 * down, so nothing under the user's cursor moves.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function NetworkBanner() {
  const online = useOnlineStatus()
  const [backOnline, setBackOnline] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onOnline = () => {
      setBackOnline(true)
      clearTimeout(timer)
      timer = setTimeout(() => setBackOnline(false), BACK_ONLINE_MS)
    }
    const onOffline = () => {
      clearTimeout(timer)
      setBackOnline(false)
    }
    window.addEventListener("online", onOnline)
    window.addEventListener("offline", onOffline)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("online", onOnline)
      window.removeEventListener("offline", onOffline)
    }
  }, [])

  const state = !online ? "offline" : backOnline ? "online" : null

  return (
    <output
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 block"
    >
      <AnimatePresence>
        {state && (
          <m.div
            key={state}
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="flex items-center justify-center gap-2 bg-foreground px-4 py-2 text-sm text-background"
          >
            {state === "offline" ? (
              <>
                <WifiOff className="size-4 shrink-0" aria-hidden />
                <span>{msg.network_offline()}</span>
              </>
            ) : (
              <>
                <Wifi className="size-4 shrink-0" aria-hidden />
                <span>{msg.network_back_online()}</span>
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </output>
  )
}

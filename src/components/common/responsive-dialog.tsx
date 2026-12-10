import { createContext, useContext, type ComponentProps } from "react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/shadcn/drawer"
import { useIsMobile } from "@/hooks/use-mobile"

/**
 * ─── ResponsiveDialog ────────────────────────────────────────────────────────
 *
 * Dialog on desktop, bottom drawer on mobile (< 768px), same API for both.
 * Use it for every modal in the app; reach for shadcn Dialog or Drawer
 * directly only when one of them is wanted on every screen size.
 *
 *   <ResponsiveDialog>
 *     <ResponsiveDialogTrigger render={<Button />}>Edit</ResponsiveDialogTrigger>
 *     <ResponsiveDialogContent>
 *       <ResponsiveDialogHeader>
 *         <ResponsiveDialogTitle>Edit profile</ResponsiveDialogTitle>
 *         <ResponsiveDialogDescription>…</ResponsiveDialogDescription>
 *       </ResponsiveDialogHeader>
 *       …
 *       <ResponsiveDialogFooter>
 *         <ResponsiveDialogClose render={<Button variant="outline" />}>Cancel</ResponsiveDialogClose>
 *         <Button>Save</Button>
 *       </ResponsiveDialogFooter>
 *     </ResponsiveDialogContent>
 *   </ResponsiveDialog>
 * ─────────────────────────────────────────────────────────────────────────────
 */

/*
 * ─── Dialog or drawer ────────────────────────────────────────────────────────
 *
 * Decided once at the root, so every part of one dialog renders the same kind.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const MobileContext = createContext<boolean | null>(null)

function useIsDrawer() {
  const isMobile = useContext(MobileContext)
  if (isMobile === null) {
    throw new Error("ResponsiveDialog parts must be inside <ResponsiveDialog>.")
  }
  return isMobile
}

interface ResponsiveDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}
function ResponsiveDialog({ children, ...props }: ResponsiveDialogProps) {
  const isMobile = useIsMobile()

  return (
    <MobileContext.Provider value={isMobile}>
      {isMobile ? (
        <Drawer showSwipeHandle {...props}>
          {children}
        </Drawer>
      ) : (
        <Dialog {...props}>{children}</Dialog>
      )}
    </MobileContext.Provider>
  )
}

/*
 * ─── No handle prop ──────────────────────────────────────────────────────────
 *
 * `handle` (detached triggers) is typed differently by Dialog and Drawer,
 * so it isn't part of the shared API.
 * ─────────────────────────────────────────────────────────────────────────────
 */
interface ResponsiveDialogTriggerProps extends Omit<
  ComponentProps<typeof DialogTrigger>,
  "handle" | "payload"
> {}
function ResponsiveDialogTrigger(props: ResponsiveDialogTriggerProps) {
  return useIsDrawer() ? (
    <DrawerTrigger {...props} />
  ) : (
    <DialogTrigger {...props} />
  )
}

interface ResponsiveDialogCloseProps extends ComponentProps<
  typeof DialogClose
> {}
function ResponsiveDialogClose(props: ResponsiveDialogCloseProps) {
  return useIsDrawer() ? <DrawerClose {...props} /> : <DialogClose {...props} />
}

interface ResponsiveDialogContentProps {
  className?: string
  children: React.ReactNode
}
function ResponsiveDialogContent({
  className,
  children,
}: ResponsiveDialogContentProps) {
  return useIsDrawer() ? (
    <DrawerContent className={className}>{children}</DrawerContent>
  ) : (
    <DialogContent className={className}>{children}</DialogContent>
  )
}

interface ResponsiveDialogHeaderProps extends ComponentProps<"div"> {}
function ResponsiveDialogHeader(props: ResponsiveDialogHeaderProps) {
  return useIsDrawer() ? (
    <DrawerHeader {...props} />
  ) : (
    <DialogHeader {...props} />
  )
}

interface ResponsiveDialogFooterProps extends ComponentProps<"div"> {}
function ResponsiveDialogFooter(props: ResponsiveDialogFooterProps) {
  return useIsDrawer() ? (
    <DrawerFooter {...props} />
  ) : (
    <DialogFooter {...props} />
  )
}

interface ResponsiveDialogTitleProps extends ComponentProps<
  typeof DialogTitle
> {}
function ResponsiveDialogTitle(props: ResponsiveDialogTitleProps) {
  return useIsDrawer() ? <DrawerTitle {...props} /> : <DialogTitle {...props} />
}

interface ResponsiveDialogDescriptionProps extends ComponentProps<
  typeof DialogDescription
> {}
function ResponsiveDialogDescription(props: ResponsiveDialogDescriptionProps) {
  return useIsDrawer() ? (
    <DrawerDescription {...props} />
  ) : (
    <DialogDescription {...props} />
  )
}

export {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
}

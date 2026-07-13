"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

// Side variants define the slide-in direction and animation classes.
// Uses data-open / data-closed attribute selectors to match the project's
// existing base-nova animation style (see src/components/ui/dialog.jsx).
const sideVariants = {
  right: {
    container:
      "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm data-open:slide-in-from-right data-closed:slide-out-to-right",
  },
  left: {
    container:
      "inset-y-0 left-0 h-full w-3/4 max-w-xs border-r sm:max-w-sm data-open:slide-in-from-left data-closed:slide-out-to-left",
  },
  top: {
    container:
      "inset-x-0 top-0 mx-auto w-full max-w-lg border-b data-open:slide-in-from-top data-closed:slide-out-to-top",
  },
  bottom: {
    container:
      "inset-x-0 bottom-0 mx-auto w-full max-w-lg border-t data-open:slide-in-from-bottom data-closed:slide-out-to-bottom",
  },
}

function Sheet({
  ...props
}) {
  return <DialogPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}) {
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}) {
  return <DialogPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}) {
  return <DialogPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  ...props
}) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

const SheetContent = React.forwardRef(function SheetContent(
  { className, children, side = "right", showCloseButton = true, ...props },
  ref
) {
  const variant = sideVariants[side] || sideVariants.right

  return (
    <SheetPortal>
      <SheetOverlay />
      <DialogPrimitive.Popup
        ref={ref}
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 bg-sidebar text-sidebar-foreground shadow-xl ring-1 ring-sidebar-border/40 duration-200 outline-none",
          "data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          variant.container,
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </SheetPortal>
  )
})

function SheetHeader({
  className,
  ...props
}) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 text-left p-6 pb-2", className)}
      {...props}
    />
  )
}

function SheetBody({
  className,
  ...props
}) {
  return (
    <div
      data-slot="sheet-body"
      className={cn("flex-1 px-6 py-2 overflow-y-auto", className)}
      {...props}
    />
  )
}

function SheetFooter({
  className,
  ...props
}) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-col gap-2 p-6 pt-4 border-t border-sidebar-border/40",
        className
      )}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}) {
  return (
    <DialogPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-heading text-base font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}) {
  return (
    <DialogPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-sidebar-foreground/70", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
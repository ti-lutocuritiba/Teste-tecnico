"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger

export function DialogContent({ className, children, ...props }) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
            />
            <DialogPrimitive.Content
                {...props}
                className={cn(
                    "fixed z-50 grid w-full max-w-lg gap-4 border border-primary/20 bg-background shadow-lg shadow-primary/20 duration-200 ease-in-out animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-10 sm:zoom-in-90 sm:slide-in-from-bottom-0",
                    "rounded-xl p-6 top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2",
                    className
                )}
            >
                {children}
                <DialogPrimitive.Close className="absolute right-4 top-4 opacity-70 hover:opacity-100 transition cursor-pointer">
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    )
}

export function DialogHeader({ className, ...props }) {
    return <div className={cn("space-y-1 text-center", className)} {...props} />
}

export function DialogTitle({ className, ...props }) {
    return (
        <DialogPrimitive.Title
            className={cn("text-lg font-bold leading-none tracking-tight", className)}
            {...props}
        />
    )
}

export function DialogDescription({ className, ...props }) {
    return (
        <DialogPrimitive.Description
            className={cn("text-sm text-muted-foreground", className)}
            {...props}
        />
    )
}

export const DialogFooter = ({ className, ...props }) => {
    return (
        <div
            className={cn("flex gap-2 justify-end pt-2 border-t border-primary/10", className)}
            {...props}
        />
    )
}

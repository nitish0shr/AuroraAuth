import * as React from "react"
import { cn } from "@/lib/utils"

const Skeleton = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
    return (
        <div
            ref={ref}
            className={cn(
                "animate-pulse rounded-md bg-slate-800/50 relative overflow-hidden",
                "before:absolute before:inset-0",
                "before:bg-gradient-to-r before:from-transparent before:via-slate-700/30 before:to-transparent",
                "before:animate-shimmer",
                className
            )}
            {...props}
        />
    )
})
Skeleton.displayName = "Skeleton"

export { Skeleton }

"use client"

import { motion } from "framer-motion"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoadingStateProps {
    text?: string
    size?: "sm" | "md" | "lg"
    className?: string
}

const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
}

export function LoadingState({ text, size = "md", className }: LoadingStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={cn("flex flex-col items-center justify-center gap-3", className)}
        >
            <Loader2 className={cn("animate-spin text-aurora-teal", sizeClasses[size])} />
            {text && <p className="text-slate-400 text-sm">{text}</p>}
        </motion.div>
    )
}

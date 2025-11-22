"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, CheckCircle2, XCircle, Info, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToastType = "success" | "error" | "info" | "warning"

export interface Toast {
    id: string
    type: ToastType
    title: string
    description?: string
    duration?: number
}

interface ToastProps extends Toast {
    onClose: (id: string) => void
}

const toastIcons = {
    success: CheckCircle2,
    error: XCircle,
    info: Info,
    warning: AlertTriangle,
}

const toastColors = {
    success: "bg-green-500/10 border-green-500/50 text-green-500",
    error: "bg-red-500/10 border-red-500/50 text-red-500",
    info: "bg-blue-500/10 border-blue-500/50 text-blue-500",
    warning: "bg-yellow-500/10 border-yellow-500/50 text-yellow-500",
}

function ToastComponent({ id, type, title, description, duration = 5000, onClose }: ToastProps) {
    React.useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id)
        }, duration)

        return () => clearTimeout(timer)
    }, [id, duration, onClose])

    const Icon = toastIcons[type]

    return (
        <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.95 }}
            className={cn(
                "relative flex items-start gap-3 p-4 rounded-lg border backdrop-blur-sm shadow-lg",
                "min-w-[300px] max-w-md",
                toastColors[type]
            )}
        >
            <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
                <p className="font-semibold text-white">{title}</p>
                {description && (
                    <p className="text-sm text-slate-300 mt-1">{description}</p>
                )}
            </div>
            <button
                onClick={() => onClose(id)}
                className="flex-shrink-0 text-slate-400 hover:text-white transition-colors"
            >
                <X className="w-4 h-4" />
            </button>
        </motion.div>
    )
}

export function ToastContainer({ toasts, onClose }: { toasts: Toast[]; onClose: (id: string) => void }) {
    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
            <AnimatePresence>
                {toasts.map((toast) => (
                    <ToastComponent key={toast.id} {...toast} onClose={onClose} />
                ))}
            </AnimatePresence>
        </div>
    )
}

"use client"

import { create } from "zustand"
import type { Toast } from "@/components/ui/toast"

interface ToastStore {
    toasts: Toast[]
    addToast: (toast: Omit<Toast, "id">) => void
    removeToast: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
    toasts: [],
    addToast: (toast) =>
        set((state) => ({
            toasts: [...state.toasts, { ...toast, id: Math.random().toString(36).slice(2) }],
        })),
    removeToast: (id) =>
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        })),
}))

export function useToast() {
    const { addToast } = useToastStore()

    return {
        toast: {
            success: (title: string, description?: string) =>
                addToast({ type: "success", title, description }),
            error: (title: string, description?: string) =>
                addToast({ type: "error", title, description }),
            info: (title: string, description?: string) =>
                addToast({ type: "info", title, description }),
            warning: (title: string, description?: string) =>
                addToast({ type: "warning", title, description }),
        },
    }
}

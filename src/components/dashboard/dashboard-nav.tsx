"use client"

import Link from "next/link"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { LayoutDashboard, Briefcase, LogOut, User } from "lucide-react"

interface DashboardNavProps {
    user: {
        name?: string | null
        email?: string | null
    }
}

export function DashboardNav({ user }: DashboardNavProps) {
    return (
        <nav className="fixed top-0 w-full z-50 bg-aurora-navy/80 backdrop-blur-xl border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center gap-8">
                        <Link href="/dashboard">
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-aurora-teal to-aurora-violet bg-clip-text text-transparent">
                                🔐 AuroraAuth
                            </h1>
                        </Link>

                        <div className="hidden md:flex items-center gap-4">
                            <Link href="/dashboard">
                                <Button variant="ghost" className="text-white hover:text-aurora-teal">
                                    <LayoutDashboard className="w-4 h-4 mr-2" />
                                    Dashboard
                                </Button>
                            </Link>
                            <Link href="/dashboard/jobs">
                                <Button variant="ghost" className="text-white hover:text-aurora-teal">
                                    <Briefcase className="w-4 h-4 mr-2" />
                                    Jobs
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-medium text-white">{user?.name || "User"}</p>
                            <p className="text-xs text-slate-400">{user?.email}</p>
                        </div>
                        <ThemeToggle />
                        <Button
                            variant="outline"
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="border-slate-700 hover:bg-red-900/20 hover:border-red-500 hover:text-red-500"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>
            </div>
        </nav>
    )
}

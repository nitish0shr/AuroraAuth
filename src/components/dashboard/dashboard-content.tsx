"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Briefcase, AlertTriangle, TrendingUp } from "lucide-react"

interface DashboardContentProps {
    user: {
        name: string | null
        companyName: string | undefined
    }
    stats: {
        totalJobs: number
        totalApplicants: number
        fraudAlerts: number
        verificationRate: number
    }
}

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
}

export function DashboardContent({ user, stats }: DashboardContentProps) {
    return (
        <div className="p-6 max-w-7xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {user.name}!</h1>
                <p className="text-slate-400">{user.companyName}</p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid md:grid-cols-4 gap-6 mb-8"
            >
                <motion.div variants={item}>
                    <Card hoverEffect>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Jobs</CardTitle>
                            <Briefcase className="w-4 h-4 text-aurora-teal" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-foreground">{stats.totalJobs}</div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div variants={item}>
                    <Card hoverEffect>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Applicants</CardTitle>
                            <Users className="w-4 h-4 text-aurora-violet" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-foreground">{stats.totalApplicants}</div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div variants={item}>
                    <Card hoverEffect>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Fraud Alerts</CardTitle>
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-foreground">{stats.fraudAlerts}</div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div variants={item}>
                    <Card hoverEffect>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Verification Rate</CardTitle>
                            <TrendingUp className="w-4 h-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-foreground">
                                {stats.verificationRate}%
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="grid md:grid-cols-2 gap-6"
            >
                <Card hoverEffect>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Link href="/dashboard/jobs/create">
                            <Button className="w-full font-bold">
                                Create New Job
                            </Button>
                        </Link>
                        <Link href="/dashboard/jobs">
                            <Button variant="outline" className="w-full">
                                View All Jobs
                            </Button>
                        </Link>
                    </CardContent>
                </Card>

                <Card hoverEffect>
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground text-sm">
                            {stats.totalApplicants > 0
                                ? `You have ${stats.totalApplicants} applicant${stats.totalApplicants !== 1 ? 's' : ''} across ${stats.totalJobs} job${stats.totalJobs !== 1 ? 's' : ''}.`
                                : "No recent activity. Create a job to get started!"}
                        </p>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    )
}

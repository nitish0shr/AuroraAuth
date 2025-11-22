"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plus, Briefcase, Users as UsersIcon } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"

interface Job {
    id: string
    title: string
    location: string | null
    type: string | null
    _count: {
        applicants: number
    }
}

interface JobsListContentProps {
    jobs: Job[]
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
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 }
}

export function JobsListContent({ jobs }: JobsListContentProps) {
    return (
        <div className="p-6">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-center mb-6"
            >
                <h1 className="text-2xl font-bold text-white">Jobs</h1>
                <Link href="/dashboard/jobs/create">
                    <Button className="bg-gradient-to-r from-aurora-teal to-aurora-violet hover:opacity-90 text-black font-bold">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Job
                    </Button>
                </Link>
            </motion.div>

            {jobs.length === 0 ? (
                <EmptyState
                    icon={Briefcase}
                    title="No jobs yet"
                    description="Create your first job posting to start receiving applicants"
                    action={{
                        label: "Create Your First Job",
                        onClick: () => window.location.href = "/dashboard/jobs/create"
                    }}
                />
            ) : (
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid gap-4"
                >
                    {jobs.map((job) => (
                        <motion.div key={job.id} variants={item}>
                            <Link href={`/dashboard/jobs/${job.id}`}>
                                <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-aurora-teal transition-all cursor-pointer group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-aurora-teal/5 to-aurora-violet/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="flex justify-between items-start relative z-10">
                                        <div>
                                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-aurora-teal transition-colors">{job.title}</h3>
                                            <div className="flex gap-4 text-sm text-slate-400">
                                                {job.location && <span>📍 {job.location}</span>}
                                                {job.type && <span>💼 {job.type}</span>}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg group-hover:bg-slate-700 transition-colors">
                                            <UsersIcon className="w-4 h-4 text-aurora-teal" />
                                            <span className="text-white font-semibold">{job._count.applicants}</span>
                                            <span className="text-slate-400 text-sm">applicants</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            )}
        </div>
    )
}

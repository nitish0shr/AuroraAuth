import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft, User } from "lucide-react"

interface JobDetailPageProps {
    params: {
        jobId: string
    }
}

const JobDetailPage = async ({ params }: JobDetailPageProps) => {
    const session = await auth()

    if (!session?.user) {
        redirect("/auth/login")
    }

    const job = await db.job.findUnique({
        where: { id: params.jobId },
        include: {
            company: true,
            applicants: {
                include: {
                    _count: {
                        select: { fraudChecks: true }
                    },
                    fraudChecks: {
                        where: { status: "FLAGGED" }
                    }
                },
                orderBy: {
                    createdAt: "desc"
                }
            }
        }
    })

    if (!job) {
        notFound()
    }

    // Check if user has access
    const user = await db.user.findUnique({
        where: { id: session.user.id }
    })

    if (user?.companyId !== job.companyId) {
        redirect("/dashboard")
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <Link href="/dashboard/jobs">
                <Button variant="ghost" className="mb-4 text-slate-400 hover:text-white">
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Back to Jobs
                </Button>
            </Link>

            <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">{job.title}</h1>
                <p className="text-aurora-teal mb-4">{job.company.name}</p>
                <div className="flex gap-4 text-slate-400 mb-6">
                    {job.location && <span>📍 {job.location}</span>}
                    {job.type && <span>💼 {job.type}</span>}
                </div>
                <div className="prose prose-invert max-w-none">
                    <h3 className="text-xl font-semibold text-white mb-3">Job Description</h3>
                    <p className="text-slate-300 whitespace-pre-wrap">{job.description}</p>
                </div>

                <div className="mt-6 p-4 bg-slate-800 rounded-lg">
                    <p className="text-sm text-slate-400">
                        Application Link:{" "}
                        <Link
                            href={`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/apply/${job.id}`}
                            className="text-aurora-teal hover:underline"
                            target="_blank"
                        >
                            {process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/apply/{job.id}
                        </Link>
                    </p>
                </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">
                        Applicants ({job.applicants.length})
                    </h2>
                    {job.applicants.length > 0 && (
                        <Link href={`/dashboard/jobs/${job.id}/constellation`}>
                            <Button variant="outline" className="border-aurora-teal text-aurora-teal hover:bg-aurora-teal/10">
                                🌌 View Constellation
                            </Button>
                        </Link>
                    )}
                </div>

                {job.applicants.length === 0 ? (
                    <div className="text-center py-12">
                        <User className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400">No applicants yet</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {job.applicants.map((applicant) => (
                            <Link
                                key={applicant.id}
                                href={`/dashboard/jobs/${job.id}/applicants/${applicant.id}`}
                            >
                                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-aurora-teal transition-all cursor-pointer">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-white mb-1">{applicant.name}</h3>
                                            <p className="text-sm text-slate-400">{applicant.email}</p>
                                            {applicant.phone && (
                                                <p className="text-sm text-slate-400">{applicant.phone}</p>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="bg-slate-900 px-3 py-1 rounded text-sm text-slate-300">
                                                {applicant.status}
                                            </div>
                                            {applicant.fraudChecks.length > 0 && (
                                                <div className="bg-red-900/20 border border-red-500 px-3 py-1 rounded text-sm text-red-500">
                                                    {applicant.fraudChecks.length} Alert{applicant.fraudChecks.length !== 1 ? 's' : ''}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default JobDetailPage

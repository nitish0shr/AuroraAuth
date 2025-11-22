import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChevronLeft } from "lucide-react"
import { ConstellationView } from "@/components/dashboard/constellation-view"

interface JobConstellationPageProps {
    params: {
        jobId: string
    }
}

const JobConstellationPage = async ({ params }: JobConstellationPageProps) => {
    const session = await auth()

    if (!session?.user) {
        redirect("/auth/login")
    }

    const job = await db.job.findUnique({
        where: { id: params.jobId },
        include: {
            applicants: {
                include: {
                    fraudChecks: true
                }
            },
            company: true
        }
    })

    if (!job) {
        notFound()
    }

    // Check access
    const user = await db.user.findUnique({
        where: { id: session.user.id }
    })

    if (user?.companyId !== job.companyId) {
        redirect("/dashboard")
    }

    // Calculate fraud scores
    const applicantData = job.applicants.map(applicant => {
        const avgScore = applicant.fraudChecks.length > 0
            ? applicant.fraudChecks.reduce((sum, check) => sum + (check.score ?? 0), 0) / applicant.fraudChecks.length
            : 0

        return {
            id: applicant.id,
            name: applicant.name,
            status: applicant.status,
            fraudScore: avgScore
        }
    })

    return (
        <div className="h-screen flex flex-col">
            <div className="p-6 border-b border-slate-800">
                <Link href={`/dashboard/jobs/${params.jobId}`}>
                    <Button variant="ghost" className="text-slate-400 hover:text-white mb-4">
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Back to Job
                    </Button>
                </Link>
                <h1 className="text-3xl font-bold text-white">{job.title} - Constellation View</h1>
                <p className="text-slate-400 mt-2">{applicantData.length} applicants</p>
            </div>

            <div className="flex-1 p-6">
                {applicantData.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                        <Card className="bg-slate-900 border-slate-800 p-12 text-center">
                            <p className="text-slate-400 text-lg">No applicants to visualize yet</p>
                            <p className="text-slate-500 text-sm mt-2">Applications will appear here as 3D nodes</p>
                        </Card>
                    </div>
                ) : (
                    <ConstellationView applicants={applicantData} />
                )}
            </div>
        </div>
    )
}

export default JobConstellationPage

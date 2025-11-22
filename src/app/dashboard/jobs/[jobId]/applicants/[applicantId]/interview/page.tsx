import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { LiveInterview } from "@/components/interview/live-interview"

interface LiveInterviewPageProps {
    params: {
        jobId: string
        applicantId: string
    }
}

const LiveInterviewPage = async ({ params }: LiveInterviewPageProps) => {
    const session = await auth()

    if (!session?.user) {
        redirect("/auth/login")
    }

    const applicant = await db.applicant.findUnique({
        where: { id: params.applicantId },
        include: {
            job: {
                include: {
                    company: true
                }
            }
        }
    })

    if (!applicant) {
        notFound()
    }

    // Check access
    const user = await db.user.findUnique({
        where: { id: session.user.id }
    })

    if (user?.companyId !== applicant.job.companyId) {
        redirect("/dashboard")
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
            <div className="max-w-7xl mx-auto">
                <Link href={`/dashboard/jobs/${params.jobId}/applicants/${params.applicantId}`}>
                    <Button variant="ghost" className="text-slate-400 hover:text-white mb-6">
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Back to Applicant
                    </Button>
                </Link>

                <LiveInterview
                    applicantId={applicant.id}
                    applicantName={applicant.name}
                />
            </div>
        </div>
    )
}

export default LiveInterviewPage

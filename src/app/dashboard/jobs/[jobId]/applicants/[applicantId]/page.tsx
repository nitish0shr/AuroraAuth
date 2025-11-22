import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { ApplicantDetail } from "@/components/dashboard/applicant-detail"

interface ApplicantPageProps {
    params: {
        jobId: string
        applicantId: string
    }
}

const ApplicantPage = async ({ params }: ApplicantPageProps) => {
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
            },
            fraudChecks: {
                orderBy: {
                    createdAt: "desc"
                }
            }
        }
    })

    if (!applicant) {
        notFound()
    }

    // Check if user has access to this applicant
    const user = await db.user.findUnique({
        where: { id: session.user.id }
    })

    if (user?.companyId !== applicant.job.companyId) {
        redirect("/dashboard")
    }

    return (
        <div className="p-6">
            <ApplicantDetail applicant={applicant} />
        </div>
    )
}

export default ApplicantPage

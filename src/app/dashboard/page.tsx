import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { DashboardContent } from "@/components/dashboard/dashboard-content"

const DashboardPage = async () => {
    const session = await auth()

    if (!session?.user) {
        redirect("/auth/login")
    }

    const user = await db.user.findUnique({
        where: { id: session.user.id },
        include: {
            company: {
                include: {
                    jobs: {
                        include: {
                            _count: {
                                select: { applicants: true }
                            }
                        }
                    }
                }
            }
        }
    })

    if (!user?.companyId) {
        redirect("/onboarding")
    }

    const totalJobs = user.company?.jobs.length || 0
    const totalApplicants = user.company?.jobs.reduce((sum, job) => sum + job._count.applicants, 0) || 0

    // Get fraud alerts count
    const fraudAlerts = await db.fraudCheck.count({
        where: {
            status: "FLAGGED",
            applicant: {
                job: {
                    companyId: user.companyId
                }
            }
        }
    })

    const verificationRate = totalApplicants > 0
        ? Math.round(((totalApplicants - fraudAlerts) / totalApplicants) * 100)
        : 0

    return (
        <DashboardContent
            user={{
                name: user.name,
                companyName: user.company?.name
            }}
            stats={{
                totalJobs,
                totalApplicants,
                fraudAlerts,
                verificationRate
            }}
        />
    )
}

export default DashboardPage

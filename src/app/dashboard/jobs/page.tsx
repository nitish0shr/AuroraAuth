import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { JobsListContent } from "@/components/dashboard/jobs-list-content"

const JobsPage = async () => {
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
                        },
                        orderBy: {
                            createdAt: "desc"
                        }
                    }
                }
            }
        }
    })

    if (!user?.companyId) {
        redirect("/onboarding")
    }

    const jobs = user.company?.jobs || []

    return <JobsListContent jobs={jobs} />
}

export default JobsPage

"use server"

import * as z from "zod"
import { db } from "@/lib/db"
import { auth } from "@/auth"

const JobSchema = z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    location: z.optional(z.string()),
    type: z.optional(z.string()),
})

export const createJob = async (values: z.infer<typeof JobSchema>) => {
    const session = await auth()

    if (!session?.user?.id) {
        return { error: "Unauthorized" }
    }

    const user = await db.user.findUnique({
        where: { id: session.user.id },
    })

    if (!user?.companyId) {
        return { error: "No company found" }
    }

    const validatedFields = JobSchema.safeParse(values)

    if (!validatedFields.success) {
        return { error: "Invalid fields!" }
    }

    const { title, description, location, type } = validatedFields.data

    try {
        const job = await db.job.create({
            data: {
                title,
                description,
                location,
                type,
                companyId: user.companyId,
                status: "OPEN"
            }
        })

        return { success: "Job created!", job }
    } catch {
        return { error: "Something went wrong!" }
    }
}

export const getJobs = async () => {
    const session = await auth()

    if (!session?.user?.id) {
        return { error: "Unauthorized" }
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

    if (!user?.company) {
        return { error: "No company found" }
    }

    return { jobs: user.company.jobs }
}

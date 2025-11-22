"use server"

import * as z from "zod"
import { db } from "@/lib/db"
import { runFraudChecks } from "@/lib/fraud-detection"

const ApplicantSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.optional(z.string()),
    resumeUrl: z.string().min(1),
    videoUrl: z.optional(z.string()),
    jobId: z.string(),
})

export const submitApplication = async (values: z.infer<typeof ApplicantSchema>) => {
    const validatedFields = ApplicantSchema.safeParse(values)

    if (!validatedFields.success) {
        return { error: "Invalid fields!" }
    }

    const { name, email, phone, resumeUrl, videoUrl, jobId } = validatedFields.data

    // Check if job exists
    const job = await db.job.findUnique({ where: { id: jobId } })
    if (!job) {
        return { error: "Job not found!" }
    }

    try {
        // Create applicant
        const applicant = await db.applicant.create({
            data: {
                name,
                email,
                phone,
                resumeUrl,
                videoUrl,
                jobId,
                status: "APPLIED"
            }
        })

        // Run fraud detection checks in the background
        runFraudChecks(applicant.id, resumeUrl, videoUrl).catch(console.error)

        return { success: "Application submitted!", applicant }
    } catch {
        return { error: "Something went wrong!" }
    }
}

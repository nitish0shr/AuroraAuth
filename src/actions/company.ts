"use server"

import * as z from "zod"
import { db } from "@/lib/db"
import { auth } from "@/auth"

const CompanySchema = z.object({
    name: z.string().min(1),
    domain: z.optional(z.string()),
})

export const createCompany = async (values: z.infer<typeof CompanySchema>) => {
    const session = await auth()

    if (!session?.user?.id) {
        return { error: "Unauthorized" }
    }

    const validatedFields = CompanySchema.safeParse(values)

    if (!validatedFields.success) {
        return { error: "Invalid fields!" }
    }

    const { name, domain } = validatedFields.data

    try {
        const company = await db.company.create({
            data: {
                name,
                domain,
                users: {
                    connect: {
                        id: session.user.id
                    }
                }
            }
        })

        await db.user.update({
            where: { id: session.user.id },
            data: {
                role: "ADMIN",
                companyId: company.id
            }
        })

        return { success: "Company created!", company }
    } catch {
        return { error: "Something went wrong!" }
    }
}

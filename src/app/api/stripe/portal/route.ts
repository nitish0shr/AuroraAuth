import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { stripe } from "@/lib/stripe/stripe"
import { db } from "@/lib/db"

export async function POST(req: NextRequest) {
    try {
        if (!stripe) {
            return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })
        }

        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await db.user.findUnique({
            where: { id: session.user.id },
            include: { company: true }
        })

        if (!user?.company?.stripeCustomerId) {
            return NextResponse.json(
                { error: "No subscription found" },
                { status: 400 }
            )
        }

        const portalSession = await stripe.billingPortal.sessions.create({
            customer: user.company.stripeCustomerId,
            return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
        })

        return NextResponse.json({ url: portalSession.url })
    } catch (error) {
        console.error("Stripe portal error:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}

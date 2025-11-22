import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { stripe, PRICE_IDS } from "@/lib/stripe/stripe"
import { db } from "@/lib/db"

export async function POST(req: NextRequest) {
    try {
        if (!stripe) {
            return NextResponse.json(
                { error: "Stripe not configured" },
                { status: 503 }
            )
        }

        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { tier } = await req.json()

        if (!["PRO", "ENTERPRISE"].includes(tier)) {
            return NextResponse.json({ error: "Invalid tier" }, { status: 400 })
        }

        const user = await db.user.findUnique({
            where: { id: session.user.id },
            include: { company: true }
        })

        if (!user?.company) {
            return NextResponse.json({ error: "No company found" }, { status: 400 })
        }

        const priceId = tier === "PRO" ? PRICE_IDS.PRO : PRICE_IDS.ENTERPRISE

        // Create or retrieve Stripe customer
        let customerId = user.company.stripeCustomerId

        if (!customerId) {
            const customer = await stripe.customers.create({
                email: user.email!,
                name: user.company.name,
                metadata: {
                    companyId: user.company.id,
                    userId: user.id,
                },
            })
            customerId = customer.id

            await db.company.update({
                where: { id: user.company.id },
                data: { stripeCustomerId: customerId }
            })
        }

        // Create Checkout Session
        const checkoutSession = await stripe.checkout.sessions.create({
            customer: customerId,
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: "subscription",
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
            metadata: {
                companyId: user.company.id,
                tier,
            },
        })

        return NextResponse.json({ url: checkoutSession.url })
    } catch (error) {
        console.error("Stripe checkout error:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}

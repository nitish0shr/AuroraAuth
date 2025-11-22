import { NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe/stripe"
import { db } from "@/lib/db"
import Stripe from "stripe"

export async function POST(req: NextRequest) {
    if (!stripe) {
        return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })
    }

    const body = await req.text()
    const signature = req.headers.get("stripe-signature")!

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        )
    } catch (err) {
        console.error("Webhook signature verification failed:", err)
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object as Stripe.Checkout.Session
                const companyId = session.metadata?.companyId
                const tier = session.metadata?.tier

                if (companyId && tier) {
                    await db.company.update({
                        where: { id: companyId },
                        data: {
                            subscriptionTier: tier as "FREE" | "PRO" | "ENTERPRISE",
                        },
                    })
                }
                break
            }

            case "customer.subscription.updated":
            case "customer.subscription.deleted": {
                const subscription = event.data.object as Stripe.Subscription
                const customerId = subscription.customer as string

                const company = await db.company.findFirst({
                    where: { stripeCustomerId: customerId }
                })

                if (company) {
                    const tier = subscription.status === "active"
                        ? (subscription.metadata.tier as "PRO" | "ENTERPRISE" || "FREE")
                        : "FREE"

                    await db.company.update({
                        where: { id: company.id },
                        data: { subscriptionTier: tier },
                    })
                }
                break
            }
        }

        return NextResponse.json({ received: true })
    } catch (error) {
        console.error("Webhook handler failed:", error)
        return NextResponse.json(
            { error: "Webhook handler failed" },
            { status: 500 }
        )
    }
}

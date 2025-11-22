"use client"

import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useState } from "react"

const pricingTiers = [
    {
        name: "Free",
        price: "$0",
        period: "/month",
        description: "Perfect for trying out AuroraAuth",
        features: [
            "50 applicants/month",
            "Basic AI resume check",
            "Email support",
            "7-day data retention"
        ],
        cta: "Start Free",
        tier: "FREE",
        highlighted: false
    },
    {
        name: "Pro",
        price: "$99",
        period: "/month",
        description: "For growing teams",
        features: [
            "1,000 applicants/month",
            "Full interview intelligence",
            "Deepfake detection",
            "Priority support",
            "30-day data retention",
            "Advanced analytics"
        ],
        cta: "Start Pro Trial",
        tier: "PRO",
        highlighted: true
    },
    {
        name: "Enterprise",
        price: "$499",
        period: "/month",
        description: "For large organizations",
        features: [
            "Unlimited applicants",
            "API access",
            "Custom integrations",
            "Dedicated support",
            "Unlimited data retention",
            "White-label option",
            "SLA guarantee"
        ],
        cta: "Upgrade to Enterprise",
        tier: "ENTERPRISE",
        highlighted: false
    }
]

export function PricingSection() {
    const [loading, setLoading] = useState<string | null>(null)

    const handleSubscribe = async (tier: string) => {
        if (tier === "FREE") {
            window.location.href = "/auth/register"
            return
        }

        setLoading(tier)
        try {
            const res = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tier }),
            })

            const data = await res.json()

            if (data.url) {
                window.location.href = data.url
            } else {
                alert("Please login first")
                window.location.href = "/auth/login"
            }
        } catch (error) {
            console.error(error)
            alert("Something went wrong")
        } finally {
            setLoading(null)
        }
    }

    return (
        <section id="pricing" className="py-24 bg-aurora-navy">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-aurora-teal to-aurora-violet bg-clip-text text-transparent">
                        Simple, Transparent Pricing
                    </h2>
                    <p className="text-xl text-slate-400">Choose the plan that fits your needs</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {pricingTiers.map((tier, index) => (
                        <div
                            key={index}
                            className={`rounded-lg p-8 ${tier.highlighted
                                    ? "bg-gradient-to-br from-aurora-teal/10 to-aurora-violet/10 border-2 border-aurora-teal shadow-2xl shadow-aurora-teal/20 scale-105"
                                    : "bg-slate-900 border border-slate-800"
                                }`}
                        >
                            {tier.highlighted && (
                                <span className="inline-block bg-gradient-to-r from-aurora-teal to-aurora-violet text-black text-xs font-bold px-3 py-1 rounded-full mb-4">
                                    MOST POPULAR
                                </span>
                            )}
                            <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                            <p className="text-slate-400 mb-4">{tier.description}</p>
                            <div className="mb-6">
                                <span className="text-5xl font-bold">{tier.price}</span>
                                <span className="text-slate-400">{tier.period}</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {tier.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                        <Check className="w-5 h-5 text-aurora-teal flex-shrink-0 mt-0.5" />
                                        <span className="text-slate-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                            <Button
                                onClick={() => handleSubscribe(tier.tier)}
                                disabled={loading === tier.tier}
                                className={`w-full ${tier.highlighted
                                        ? "bg-gradient-to-r from-aurora-teal to-aurora-violet hover:opacity-90 text-black font-bold"
                                        : "bg-slate-800 hover:bg-slate-700"
                                    }`}
                                size="lg"
                            >
                                {loading === tier.tier ? "Loading..." : tier.cta}
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

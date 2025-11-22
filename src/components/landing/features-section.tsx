"use client"

import { Shield, Brain, Video, Users, Zap, Lock } from "lucide-react"

const features = [
    {
        icon: Brain,
        title: "AI Resume Detection",
        description: "Identify AI-generated resumes with 95%+ accuracy using advanced ML models.",
        color: "text-aurora-teal"
    },
    {
        icon: Shield,
        title: "Identity Verification",
        description: "Real-time ID + selfie liveness checks with AR scanning capabilities.",
        color: "text-aurora-violet"
    },
    {
        icon: Video,
        title: "Deepfake Detection",
        description: "Analyze video interviews for lip-sync issues, gaze patterns, and voice mismatches.",
        color: "text-aurora-purple"
    },
    {
        icon: Users,
        title: "Reference Verification",
        description: "Automated reference outreach with fake reference detection via email & LinkedIn cross-checks.",
        color: "text-aurora-cyan"
    },
    {
        icon: Zap,
        title: "Real-Time Intelligence",
        description: "Live interview flags with voice-activated queries and AI-generated answer detection.",
        color: "text-aurora-teal"
    },
    {
        icon: Lock,
        title: "Compliance & Audit",
        description: "Exportable PDF reports and complete audit trails for every fraud check.",
        color: "text-aurora-violet"
    }
]

export function FeaturesSection() {
    return (
        <section id="features" className="py-24 bg-slate-950">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-aurora-teal to-aurora-violet bg-clip-text text-transparent">
                        Complete Fraud Detection Suite
                    </h2>
                    <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                        Powered by cutting-edge AI and real-time verification APIs
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="group bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-aurora-teal transition-all duration-300 hover:shadow-lg hover:shadow-aurora-teal/20"
                        >
                            <feature.icon className={`w-12 h-12 ${feature.color} mb-4 group-hover:scale-110 transition-transform`} />
                            <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                            <p className="text-slate-400">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

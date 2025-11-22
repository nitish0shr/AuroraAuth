import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AuroraHero } from "@/components/landing/aurora-hero"
import { PricingSection } from "@/components/landing/pricing-section"
import { FeaturesSection } from "@/components/landing/features-section"

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-aurora-navy text-white">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-aurora-navy/80 backdrop-blur-md border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-aurora-teal to-aurora-violet bg-clip-text text-transparent">
                                🔐 AuroraAuth
                            </h1>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link href="/auth/login">
                                <Button variant="ghost" className="text-white hover:text-aurora-teal">
                                    Login
                                </Button>
                            </Link>
                            <Link href="/auth/register">
                                <Button className="bg-gradient-to-r from-aurora-teal to-aurora-violet hover:opacity-90">
                                    Get Started
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section with 3D Aurora */}
            <AuroraHero />

            {/* Features Section */}
            <FeaturesSection />

            {/* Pricing Section */}
            <PricingSection />

            {/* Footer */}
            <footer className="bg-slate-950 border-t border-slate-800 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-400">
                    <p>&copy; 2025 AuroraAuth. All rights reserved.</p>
                </div>
            </footer>
        </div>
    )
}

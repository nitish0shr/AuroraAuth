import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { CompanyForm } from "@/components/onboarding/company-form"

const OnboardingPage = async () => {
    const session = await auth()

    if (!session?.user) {
        redirect("/auth/login")
    }

    const user = await db.user.findUnique({
        where: { id: session.user.id },
    })

    if (user?.companyId) {
        redirect("/dashboard")
    }

    return (
        <div className="h-full flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 to-slate-950">
            <div className="w-[600px]">
                <CompanyForm />
            </div>
        </div>
    )
}

export default OnboardingPage

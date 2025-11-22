import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { JobForm } from "@/components/jobs/job-form"

const CreateJobPage = async () => {
    const session = await auth()

    if (!session?.user) {
        redirect("/auth/login")
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-white mb-6">Create New Job</h1>
            <JobForm />
        </div>
    )
}

export default CreateJobPage

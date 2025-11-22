import { db } from "@/lib/db"
import { ApplicantForm } from "@/components/apply/applicant-form"
import { notFound } from "next/navigation"

interface ApplyPageProps {
    params: {
        jobId: string
    }
}

const ApplyPage = async ({ params }: ApplyPageProps) => {
    const job = await db.job.findUnique({
        where: { id: params.jobId },
        include: {
            company: true
        }
    })

    if (!job) {
        notFound()
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            <div className="max-w-4xl mx-auto px-4 py-12">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 mb-8">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-white mb-2">{job.title}</h1>
                        <p className="text-aurora-teal text-lg">{job.company.name}</p>
                        <div className="flex gap-4 mt-4 text-slate-400">
                            {job.location && <span>📍 {job.location}</span>}
                            {job.type && <span>💼 {job.type}</span>}
                        </div>
                    </div>

                    <div className="prose prose-invert max-w-none">
                        <h3 className="text-xl font-semibold text-white mb-3">Job Description</h3>
                        <p className="text-slate-300 whitespace-pre-wrap">{job.description}</p>
                    </div>
                </div>

                <ApplicantForm jobId={job.id} />
            </div>
        </div>
    )
}

export default ApplyPage

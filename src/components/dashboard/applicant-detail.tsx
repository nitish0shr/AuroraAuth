"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, AlertTriangle, CheckCircle, XCircle, Mail, Phone, FileText, Video, Copy } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"

interface FraudCheck {
    id: string
    type: string
    status: string
    score: number | null
    details: any
    createdAt: Date
}

interface Applicant {
    id: string
    name: string
    email: string
    phone: string | null
    resumeUrl: string
    videoUrl: string | null
    status: string
    fraudChecks: FraudCheck[]
}

interface ApplicantDetailProps {
    applicant: Applicant
}

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
}

export function ApplicantDetail({ applicant }: ApplicantDetailProps) {
    const { toast } = useToast()

    const copyEmail = () => {
        navigator.clipboard.writeText(applicant.email)
        toast.success("Email copied", "Applicant email copied to clipboard")
    }

    const getFraudCheckColor = (status: string) => {
        switch (status) {
            case "PASSED": return "text-green-500"
            case "FLAGGED": return "text-yellow-500"
            case "FAILED": return "text-red-500"
            default: return "text-slate-400"
        }
    }

    const getFraudCheckIcon = (status: string) => {
        switch (status) {
            case "PASSED": return <CheckCircle className="w-5 h-5" />
            case "FLAGGED": return <AlertTriangle className="w-5 h-5" />
            case "FAILED": return <XCircle className="w-5 h-5" />
            default: return <Shield className="w-5 h-5" />
        }
    }

    const getFraudCheckLabel = (type: string) => {
        switch (type) {
            case "RESUME_AI": return "AI Resume Check"
            case "IDENTITY": return "Identity Verification"
            case "DEEPFAKE": return "Deepfake Detection"
            case "REFERENCE": return "Reference Verification"
            case "INTERVIEW_INTELLIGENCE": return "Interview Analysis"
            default: return type
        }
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-6"
        >
            {/* Applicant Header */}
            <motion.div variants={item}>
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl text-white mb-2">{applicant.name}</CardTitle>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-slate-400 group">
                                        <Mail className="w-4 h-4" />
                                        <span>{applicant.email}</span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={copyEmail}
                                        >
                                            <Copy className="w-3 h-3" />
                                        </Button>
                                    </div>
                                    {applicant.phone && (
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Phone className="w-4 h-4" />
                                            <span>{applicant.phone}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <Badge className="bg-aurora-teal text-black font-bold animate-pulse">
                                {applicant.status}
                            </Badge>
                        </div>
                    </CardHeader>
                </Card>
            </motion.div>

            {/* Documents */}
            <div className="grid md:grid-cols-2 gap-6">
                <motion.div variants={item}>
                    <Card className="bg-slate-900 border-slate-800" hoverEffect>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2 text-white">
                                <FileText className="w-5 h-5 text-aurora-teal" />
                                Resume
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <a
                                href={applicant.resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-aurora-teal hover:underline"
                            >
                                View Resume →
                            </a>
                        </CardContent>
                    </Card>
                </motion.div>

                {applicant.videoUrl && (
                    <motion.div variants={item}>
                        <Card className="bg-slate-900 border-slate-800" hoverEffect>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2 text-white">
                                    <Video className="w-5 h-5 text-aurora-violet" />
                                    Video Introduction
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <a
                                    href={applicant.videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-aurora-violet hover:underline"
                                >
                                    View Video →
                                </a>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </div>

            {/* Fraud Detection Results */}
            <motion.div variants={item}>
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2 text-white">
                            <Shield className="w-6 h-6 text-aurora-teal" />
                            Fraud Detection Results
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {applicant.fraudChecks.length === 0 ? (
                            <p className="text-slate-400">No fraud checks performed yet...</p>
                        ) : (
                            applicant.fraudChecks.map((check) => (
                                <motion.div
                                    key={check.id}
                                    whileHover={{ scale: 1.01 }}
                                    className="bg-slate-800 border border-slate-700 rounded-lg p-4 transition-colors hover:border-aurora-teal/50"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <span className={getFraudCheckColor(check.status)}>
                                                {getFraudCheckIcon(check.status)}
                                            </span>
                                            <div>
                                                <h4 className="font-semibold text-white">
                                                    {getFraudCheckLabel(check.type)}
                                                </h4>
                                                <p className="text-sm text-slate-400">
                                                    {new Date(check.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                        {check.score !== null && (
                                            <div className="text-right">
                                                <p className="text-sm text-slate-400">Fraud Score</p>
                                                <p className={`text-2xl font-bold ${check.score > 70 ? "text-red-500" :
                                                    check.score > 40 ? "text-yellow-500" :
                                                        "text-green-500"
                                                    }`}>
                                                    {check.score.toFixed(1)}%
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {check.details && (
                                        <div className="bg-slate-900 rounded p-3 mt-3">
                                            <pre className="text-xs text-slate-300 overflow-auto">
                                                {JSON.stringify(check.details, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </motion.div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    )
}

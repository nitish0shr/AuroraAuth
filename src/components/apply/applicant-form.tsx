"use client"

import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState, useTransition } from "react"
import { Input } from "@/components/ui/input"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription
} from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { submitApplication } from "@/actions/applicant"
import { Upload, CheckCircle } from "lucide-react"

const ApplicantSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Valid email is required"),
    phone: z.string().optional(),
    resumeUrl: z.string().min(1, "Resume is required"),
    videoUrl: z.string().optional(),
})

interface ApplicantFormProps {
    jobId: string
}

export function ApplicantForm({ jobId }: ApplicantFormProps) {
    const [error, setError] = useState<string | undefined>("")
    const [success, setSuccess] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [resumeFile, setResumeFile] = useState<string>("")
    const [videoFile, setVideoFile] = useState<string>("")

    const form = useForm<z.infer<typeof ApplicantSchema>>({
        resolver: zodResolver(ApplicantSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            resumeUrl: "",
            videoUrl: "",
        },
    })

    const handleFileUpload = async (file: File, type: "resume" | "video") => {
        // In production: Upload to Supabase Storage or S3
        // For now: Create a temporary URL
        const mockUrl = `https://storage.auroraauth.com/${type}/${file.name}`

        if (type === "resume") {
            setResumeFile(file.name)
            form.setValue("resumeUrl", mockUrl)
        } else {
            setVideoFile(file.name)
            form.setValue("videoUrl", mockUrl)
        }
    }

    const onSubmit = (values: z.infer<typeof ApplicantSchema>) => {
        setError("")

        startTransition(() => {
            submitApplication({ ...values, jobId })
                .then((data) => {
                    if (data.error) {
                        setError(data.error)
                    } else {
                        setSuccess(true)
                    }
                })
        })
    }

    if (success) {
        return (
            <Card className="w-full bg-slate-900 border-slate-800 text-white text-center py-12">
                <CardContent className="pt-6">
                    <CheckCircle className="w-16 h-16 text-aurora-teal mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
                    <p className="text-slate-400">
                        Your application is being reviewed. We'll run fraud detection checks and get back to you soon.
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-full bg-slate-900 border-slate-800 text-white">
            <CardHeader>
                <CardTitle>Apply for this Position</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6"
                    >
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name *</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder="John Doe"
                                            className="bg-slate-800 border-slate-700 text-white"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email *</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                type="email"
                                                placeholder="john@example.com"
                                                className="bg-slate-800 border-slate-700 text-white"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                placeholder="+1 (555) 123-4567"
                                                className="bg-slate-800 border-slate-700 text-white"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormItem>
                            <FormLabel>Resume * (PDF, DOC, DOCX)</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <input
                                        type="file"
                                        disabled={isPending}
                                        accept=".pdf,.doc,.docx"
                                        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], "resume")}
                                        className="hidden"
                                        id="resume-upload"
                                    />
                                    <label
                                        htmlFor="resume-upload"
                                        className="flex items-center justify-center gap-2 bg-slate-800 border border-slate-700 rounded-md p-3 cursor-pointer hover:bg-slate-750 transition"
                                    >
                                        <Upload className="w-5 h-5 text-aurora-teal" />
                                        <span className="text-white">
                                            {resumeFile || "Upload Resume"}
                                        </span>
                                    </label>
                                </div>
                            </FormControl>
                            <FormDescription className="text-slate-400">
                                AI-powered resume analysis will be performed automatically
                            </FormDescription>
                            <FormMessage />
                        </FormItem>

                        <FormItem>
                            <FormLabel>Video Introduction (Optional)</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <input
                                        type="file"
                                        disabled={isPending}
                                        accept="video/*"
                                        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], "video")}
                                        className="hidden"
                                        id="video-upload"
                                    />
                                    <label
                                        htmlFor="video-upload"
                                        className="flex items-center justify-center gap-2 bg-slate-800 border border-slate-700 rounded-md p-3 cursor-pointer hover:bg-slate-750 transition"
                                    >
                                        <Upload className="w-5 h-5 text-aurora-violet" />
                                        <span className="text-white">
                                            {videoFile || "Upload Video (Optional)"}
                                        </span>
                                    </label>
                                </div>
                            </FormControl>
                            <FormDescription className="text-slate-400">
                                Deepfake detection will be applied if you upload a video
                            </FormDescription>
                        </FormItem>

                        {error && (
                            <div className="bg-destructive/15 p-3 rounded-md text-sm text-destructive">
                                {error}
                            </div>
                        )}

                        <Button
                            disabled={isPending}
                            type="submit"
                            className="w-full bg-gradient-to-r from-aurora-teal to-aurora-violet hover:opacity-90 text-black font-bold"
                            size="lg"
                        >
                            Submit Application
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}

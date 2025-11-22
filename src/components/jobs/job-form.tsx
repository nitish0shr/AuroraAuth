"use client"

import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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
import { createJob } from "@/actions/job"

const JobSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    location: z.string().optional(),
    type: z.string().optional(),
})

export function JobForm() {
    const router = useRouter()
    const [error, setError] = useState<string | undefined>("")
    const [isPending, startTransition] = useTransition()

    const form = useForm<z.infer<typeof JobSchema>>({
        resolver: zodResolver(JobSchema),
        defaultValues: {
            title: "",
            description: "",
            location: "",
            type: "",
        },
    })

    const onSubmit = (values: z.infer<typeof JobSchema>) => {
        setError("")

        startTransition(() => {
            createJob(values)
                .then((data) => {
                    if (data.error) {
                        setError(data.error)
                    } else {
                        router.push("/dashboard/jobs")
                        router.refresh()
                    }
                })
        })
    }

    return (
        <Card className="w-full bg-slate-900 border-slate-800 text-white">
            <CardHeader>
                <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6"
                    >
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Job Title *</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            disabled={isPending}
                                            placeholder="Senior Software Engineer"
                                            className="bg-slate-800 border-slate-700 text-white"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Job Description *</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            disabled={isPending}
                                            placeholder="Describe the role, responsibilities, requirements..."
                                            className="bg-slate-800 border-slate-700 text-white min-h-[200px]"
                                        />
                                    </FormControl>
                                    <FormDescription className="text-slate-400">
                                        Provide a detailed description of the job role and requirements
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="location"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Location</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                placeholder="San Francisco, CA"
                                                className="bg-slate-800 border-slate-700 text-white"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Job Type</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                placeholder="Full-time, Remote"
                                                className="bg-slate-800 border-slate-700 text-white"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {error && (
                            <div className="bg-destructive/15 p-3 rounded-md text-sm text-destructive">
                                {error}
                            </div>
                        )}

                        <div className="flex gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.back()}
                                className="border-slate-700 hover:bg-slate-800"
                            >
                                Cancel
                            </Button>
                            <Button
                                disabled={isPending}
                                type="submit"
                                className="bg-gradient-to-r from-aurora-teal to-aurora-violet hover:opacity-90 text-black font-bold"
                            >
                                Create Job
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}

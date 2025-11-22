"use client"

import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { Input } from "@/components/ui/input"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createCompany } from "@/actions/company"

const CompanySchema = z.object({
    name: z.string().min(1, {
        message: "Company name is required",
    }),
    domain: z.optional(z.string()),
})

export const CompanyForm = () => {
    const router = useRouter()
    const [error, setError] = useState<string | undefined>("")
    const [isPending, startTransition] = useTransition()

    const form = useForm<z.infer<typeof CompanySchema>>({
        resolver: zodResolver(CompanySchema),
        defaultValues: {
            name: "",
            domain: "",
        },
    })

    const onSubmit = (values: z.infer<typeof CompanySchema>) => {
        setError("")

        startTransition(() => {
            createCompany(values)
                .then((data) => {
                    if (data.error) {
                        setError(data.error)
                    } else {
                        router.push("/dashboard")
                        router.refresh()
                    }
                })
        })
    }

    return (
        <Card className="w-full shadow-md bg-slate-900 border-slate-800 text-white">
            <CardHeader>
                <CardTitle className="text-2xl">Create Company</CardTitle>
                <CardDescription className="text-slate-400">
                    Set up your company workspace to start hiring.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6"
                    >
                        <div className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Company Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                placeholder="Acme Inc."
                                                className="bg-slate-800 border-slate-700 text-white"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="domain"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Domain (Optional)</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                disabled={isPending}
                                                placeholder="acme.com"
                                                className="bg-slate-800 border-slate-700 text-white"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        {error && (
                            <div className="bg-destructive/15 p-3 rounded-md flex items-center gap-x-2 text-sm text-destructive">
                                <p>{error}</p>
                            </div>
                        )}
                        <Button
                            disabled={isPending}
                            type="submit"
                            className="w-full bg-teal-500 hover:bg-teal-600 text-black font-bold"
                        >
                            Create Workspace
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}

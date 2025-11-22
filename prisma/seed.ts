import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    console.log("🌱 Seeding database...")

    // Create demo company
    const company = await prisma.company.upsert({
        where: { id: "demo-company-id" },
        update: {},
        create: {
            id: "demo-company-id",
            name: "AcmeCorp",
            domain: "acmecorp.com",
            subscriptionTier: "PRO",
        },
    })

    console.log("✅ Created company:", company.name)

    // Create demo admin user
    const hashedPassword = await bcrypt.hash("password123", 10)

    const adminUser = await prisma.user.upsert({
        where: { email: "admin@acmecorp.com" },
        update: {},
        create: {
            email: "admin@acmecorp.com",
            name: "Admin User",
            password: hashedPassword,
            role: "ADMIN",
            companyId: company.id,
        },
    })

    console.log("✅ Created admin user:", adminUser.email)

    // Create demo jobs
    const jobs = await Promise.all([
        prisma.job.upsert({
            where: { id: "job-1" },
            update: {},
            create: {
                id: "job-1",
                title: "Senior Software Engineer",
                description: `We're looking for an experienced Senior Software Engineer to join our team.

Requirements:
- 5+ years of experience in software development
- Strong knowledge of React, Node.js, and TypeScript
- Experience with cloud platforms (AWS, GCP, or Azure)
- Excellent problem-solving skills

Responsibilities:
- Design and implement scalable web applications
- Mentor junior developers
- Collaborate with product and design teams
- Write clean, maintainable code`,
                location: "San Francisco, CA (Remote)",
                type: "Full-time",
                companyId: company.id,
                status: "OPEN",
            },
        }),
        prisma.job.upsert({
            where: { id: "job-2" },
            update: {},
            create: {
                id: "job-2",
                title: "Product Manager",
                description: `Join our product team as a Product Manager to drive innovation.

Requirements:
- 3+ years of product management experience
- Strong analytical and communication skills
- Experience with Agile methodologies
- Technical background preferred

Responsibilities:
- Define product strategy and roadmap
- Work with engineering and design teams
- Gather and prioritize customer requirements
- Analyze market trends and competition`,
                location: "New York, NY",
                type: "Full-time",
                companyId: company.id,
                status: "OPEN",
            },
        }),
    ])

    console.log("✅ Created jobs:", jobs.length)

    // Create demo applicants
    const applicants = await Promise.all([
        prisma.applicant.create({
            data: {
                name: "John Doe",
                email: "john.doe@example.com",
                phone: "+1 (555) 123-4567",
                resumeUrl: "https://example.com/resumes/john-doe.pdf",
                videoUrl: "https://example.com/videos/john-doe.mp4",
                jobId: jobs[0].id,
                status: "APPLIED",
            },
        }),
        prisma.applicant.create({
            data: {
                name: "Jane Smith",
                email: "jane.smith@example.com",
                phone: "+1 (555) 987-6543",
                resumeUrl: "https://example.com/resumes/jane-smith.pdf",
                jobId: jobs[0].id,
                status: "SCREENING",
            },
        }),
        prisma.applicant.create({
            data: {
                name: "Bob Johnson",
                email: "bob.johnson@example.com",
                resumeUrl: "https://example.com/resumes/bob-johnson.pdf",
                jobId: jobs[1].id,
                status: "APPLIED",
            },
        }),
    ])

    console.log("✅ Created applicants:", applicants.length)

    // Create fraud checks for applicants
    const fraudChecks = await Promise.all([
        // John Doe - PASSED all checks
        prisma.fraudCheck.create({
            data: {
                applicantId: applicants[0].id,
                type: "RESUME_AI",
                status: "PASSED",
                score: 15.5,
                details: {
                    analysis: "Content appears authentic",
                    confidence: 0.92,
                    highlighted_sections: [],
                },
            },
        }),
        prisma.fraudCheck.create({
            data: {
                applicantId: applicants[0].id,
                type: "DEEPFAKE",
                status: "PASSED",
                score: 8.2,
                details: {
                    analysis: "Video appears authentic",
                    lip_sync_score: 0.96,
                    gaze_score: 0.94,
                    audio_fingerprint_match: 0.98,
                },
            },
        }),
        // Jane Smith - FLAGGED for AI resume
        prisma.fraudCheck.create({
            data: {
                applicantId: applicants[1].id,
                type: "RESUME_AI",
                status: "FLAGGED",
                score: 78.3,
                details: {
                    analysis: "High likelihood of AI-generated content",
                    confidence: 0.89,
                    highlighted_sections: ["Summary section", "Work experience descriptions"],
                },
            },
        }),
        // Bob Johnson - PASSED
        prisma.fraudCheck.create({
            data: {
                applicantId: applicants[2].id,
                type: "RESUME_AI",
                status: "PASSED",
                score: 22.1,
                details: {
                    analysis: "Content appears authentic",
                    confidence: 0.85,
                },
            },
        }),
    ])

    console.log("✅ Created fraud checks:", fraudChecks.length)

    console.log("\n🎉 Seeding completed!")
    console.log("\n📧 Login credentials:")
    console.log("   Email: admin@acmecorp.com")
    console.log("   Password: password123")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

# AuroraAuth

🔐 **AuroraAuth** is an AI-powered hiring fraud detection and candidate authenticity verification platform. Detect AI-generated resumes, fake identities, proxy interviews, deepfakes, and reference fraud in real-time.

## Features

- ✨ **3D Aurora Landing Page** with Three.js animations
- 🔐 **NextAuth.js v5** authentication (Email/Password, Google, LinkedIn)
- 🏢 **Company & Team Management**
- 💼 **Job Creation & Management**
- 📝 **Public Applicant Portal** with resume & video upload
- 🤖 **AI Resume Detection** (mock implementation - integrate Originality.ai in production)
- 🆔 **Identity Verification** (mock implementation - integrate Persona/Onfido in production)
- 📹 **Deepfake Detection** (mock implementation - integrate Hive in production)
- 📞 **Reference Verification** automation
- 💳 **Stripe Integration Ready** (subscription tiers configured)
- 📊 **Fraud Checks Dashboard** with detailed analysis

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API routes
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: NextAuth.js v5
- **3D Graphics**: Three.js
- **Animations**: Framer Motion
- **Payments**: Stripe
- **File Storage**: Supabase Storage (or AWS S3)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Environment variables (see `.env.example`)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd AuroraAuth
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
- `DATABASE_URL`: PostgreSQL connection string
- `AUTH_SECRET`: Run `openssl rand -base64 32` to generate
- OAuth credentials (Google, LinkedIn)
- Stripe keys
- Supabase keys (for storage)
- API keys for fraud detection services

4. Run database migrations:
```bash
npx prisma migrate dev
```

5. Generate Prisma client:
```bash
npx prisma generate
```

6. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page.

## Project Structure

```
src/
├── app/                    # Next.js 15 App Router pages
│   ├── page.tsx           # Landing page with 3D aurora
│   ├── auth/              # Authentication pages (login, register)
│   ├── dashboard/         # Protected dashboard routes
│   │   └── jobs/         # Job management
│   ├── apply/            # Public applicant portal
│   └── onboarding/       # Company setup
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── auth/             # Auth-related components
│   ├── landing/          # Landing page sections
│   ├── jobs/             # Job management components
│   ├── apply/            # Applicant form
│   └── dashboard/        # Dashboard components
├── actions/              # Server actions
│   ├── login.ts
│   ├── register.ts
│   ├── company.ts
│   ├── job.ts
│   └── applicant.ts
├── lib/
│   ├── db.ts             # Prisma client
│   ├── utils.ts          # Utility functions
│   ├── supabase.ts       # Supabase client
│   └── fraud-detection.ts # Fraud detection logic
├── schemas/              # Zod validation schemas
├── data/                 # Data access layer
├── types/                # TypeScript types
└── hooks/                # React hooks

prisma/
└── schema.prisma         # Database schema
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub

2. Import project to Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your repository
   - Add environment variables from `.env.example`

3. Configure PostgreSQL:
   - Use [Neon](https://neon.tech) or [Supabase Postgres](https://supabase.com) for production database
   - Add `DATABASE_URL` and `DIRECT_URL` to Vercel environment variables

4. Deploy!

### Post-Deployment

1. Run migrations:
```bash
npx prisma migrate deploy
```

2. Set up Stripe webhooks:
   - Add webhook endpoint: `https://your-domain.com/api/stripe/webhook`
   - Update `STRIPE_WEBHOOK_SECRET` in environment variables

## Fraud Detection Integrations

The current implementation uses **mock fraud detection** for demonstration. To integrate real APIs in production:

### AI Resume Detection
Replace mock in `src/lib/fraud-detection.ts`:
- Use [Originality.ai API](https://originality.ai/ai-content-detector-api)
- Or HuggingFace GPT-2 detector model

### Identity Verification
- Integrate [Persona](https://withpersona.com/docs) or [Onfido](https://documentation.onfido.com/)
- Add ID document upload + selfie liveness check

### Deepfake Detection
- Use [Hive Moderation API](https://thehive.ai/apis/deepfake-detection)
- Analyze lip-sync, gaze patterns, audio fingerprints

### Reference Verification
- Implement email automation (SendGrid/AWS SES)
- Cross-check LinkedIn profiles via API

## Subscription Tiers

- **Free**: 50 applicants/month, basic AI resume check
- **Pro**: $99/month - 1,000 applicants, full fraud detection suite
- **Enterprise**: $499/month - Unlimited, API access, white-label

## Security

- NextAuth.js handles authentication securely
- All routes are protected via middleware
- Passwords are hashed with bcrypt
- CSRF protection enabled
- Rate limiting recommended for production

## License

MIT

## Support

For issues or questions, please open a GitHub issue.

---

Built with ❤️ by the AuroraAuth Team

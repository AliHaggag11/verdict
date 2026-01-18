# Verdict — Decide Before You Build

An AI Product Manager SaaS for non-technical founders. This system behaves like a calm, brutally honest senior PM that challenges weak ideas, flags risks, and prevents founders from building nonsense.

## Philosophy

- **Disagrees when appropriate** — Never blindly validates ideas
- **Clarity > Encouragement** — Honest feedback over feel-good responses  
- **Opinionated > Generic** — Specific advice, not platitudes
- **Decision support > Ideation** — Helps you decide, not just brainstorm
- Every output reduces uncertainty or kills bad ideas early

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| AI | Google Gemini (gemini-2.0-flash) |
| Auth | JWT (access + refresh tokens) |

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Google AI API key (Gemini)

### 1. Clone and Install

```bash
cd verdict
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/verdict"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
GEMINI_API_KEY="your-gemini-api-key"
```

### 3. Set Up Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with test data
npm run db:seed
```

### 4. Start Development

```bash
# Terminal 1: Start API server
npm run dev:api

# Terminal 2: Start frontend
npm run dev:web
```

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@verdict.ai | admin123 |
| Founder | founder@example.com | founder123 |
| Expert | expert@verdict.ai | expert123 |

## API Reference

Base URL: `http://localhost:3001/api/v1`

### Authentication

```bash
# Register
POST /auth/register
{ "email": "...", "password": "...", "name": "..." }

# Login
POST /auth/login
{ "email": "...", "password": "..." }

# Refresh token
POST /auth/refresh
{ "refreshToken": "..." }
```

### Projects

```bash
# List projects
GET /projects

# Create project
POST /projects
{ "name": "...", "rawIdea": "...", "targetCustomer": "...", "industry": "...", "constraints": "...", "revenueIntent": "..." }

# Get project
GET /projects/:id

# Run AI analysis
POST /projects/:id/analyze

# Add competitor
POST /projects/:id/competitors
{ "name": "...", "description": "...", "website": "...", "pricing": "..." }

# Generate differentiation assessment
POST /projects/:id/differentiation

# Generate PRD
POST /projects/:id/prd

# Generate cost estimate
POST /projects/:id/cost

# Generate interview script
POST /projects/:id/interviews
{ "targetPersona": "..." }

# Upload transcript for analysis
POST /projects/:id/interviews/:interviewId/transcripts
{ "content": "..." }
```

## Project Structure

```
verdict/
├── apps/
│   ├── web/                 # Next.js frontend
│   │   ├── app/             # App Router pages
│   │   ├── components/      # UI components
│   │   │   ├── ui/          # shadcn/ui components
│   │   │   └── custom/      # Verdict components
│   │   └── lib/             # Utilities
│   └── api/                 # Express backend
│       ├── src/
│       │   ├── routes/      # API endpoints
│       │   ├── middleware/  # Auth, errors
│       │   └── services/    # AI logic
│       │       └── ai/      # Domain prompts
│       └── package.json
├── packages/
│   ├── database/            # Prisma schema
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts
│   └── shared/              # Types & validation
│       └── src/
│           ├── types.ts
│           └── validation.ts
├── .env.example
├── docker-compose.yml
└── package.json
```

## Core Domains

| Domain | Description |
|--------|-------------|
| Idea Interrogation | Restructures raw ideas, flags vague language, identifies risks |
| Competitor Analysis | Maps competitive landscape with threat levels |
| Differentiation | Evaluates real vs fake competitive advantages |
| PRD Generation | Creates realistic PRDs with explicit non-goals |
| Interview Engine | Generates unbiased scripts, analyzes transcripts for signal vs noise |
| Cost Estimation | Provides realistic time/budget estimates with hidden complexity warnings |
| Decision History | Tracks all decisions and confidence over time |
| Expert Review | Human-in-the-loop for additional validation |

## AI Behavior

The AI is configured to:

1. **Never agree blindly** — Always find something to critique
2. **Flag vague language** — Call out buzzwords and undefined terms
3. **Call out fake differentiation** — "This is not differentiation"
4. **Be harsh but professional** — "This is weak" over soft language
5. **Explain reasoning** — Every output includes detailed rationale
6. **Give realistic scores** — Most untested ideas score 20-50%, not 80%+

## Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## License

MIT

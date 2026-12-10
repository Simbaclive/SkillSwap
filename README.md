# Skill-Swap — Student Peer Mentorship Platform

Skill-Swap is a full-stack Next.js App Router web application built for **WDD 430: Web Full-Stack Development**. It connects university students so they can offer skills they know, request help on subjects they are learning, and propose peer-to-peer skill swaps.

## Team Members
- **Clive Simbarashe Musika**
- **Henrique Missieri Gregorio**
- **Malcom Othieno**

## Tech Stack & Architecture
- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Authentication:** Auth.js v5 (`next-auth@beta`) with Credentials provider and JWT sessions
- **Database:** PostgreSQL via `@neondatabase/serverless` (with automatic seeded local JSON fallback when `DATABASE_URL` is omitted)
- **Data Flow:** Client Components (`TopicsClient`, `SwapProposalForm`, `DashboardClient`) -> Next.js Route Handlers (`/api/listings`, `/api/swaps`, `/api/members`) -> Database Layer (`lib/db.ts`)

## Local Setup & Run Instructions
1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/Simbaclive/SkillSwap.git
   cd SkillSwap
   npm install
   ```
2. Create a `.env.local` file in the project root:
   ```env
   AUTH_SECRET=skillswap-wdd430-super-secret-key-2026
   AUTH_TRUST_HOST=true
   # Optional for PostgreSQL persistence:
   # DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Demo Credentials
- **Email:** `clive@skillswap.edu` (or `henrique@skillswap.edu`, `malcom@skillswap.edu`)
- **Password:** `Student123!`

## API Endpoints
- `POST /api/auth/register` — Register a new student account
- `GET /api/listings` & `POST /api/listings` — Browse/search active offers & requests; create new listing (authenticated)
- `GET / PATCH / DELETE /api/listings/[id]` — Read, update/toggle active status, or delete owned listing
- `GET /api/swaps` & `POST /api/swaps` — List member swaps; propose a swap between two active offers
- `POST /api/swaps/[swapId]/accept` & `POST /api/swaps/[swapId]/decline` — Accept or decline incoming swap proposals
- `GET /api/members/[memberId]` & `PATCH /api/members/me` — View public student profile; update signed-in profile

## Deployment (Vercel)
1. Import `Simbaclive/SkillSwap` into Vercel.
2. Add environment variables `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, and `DATABASE_URL` (Neon/Vercel Postgres).
3. Deploy from `main`.

## Known Issues & Future Opportunities
- Adding real-time in-app messaging and calendar scheduling slots for accepted swaps.
- Adding post-session peer ratings and course code tags (e.g., WDD 430, CSE 341).

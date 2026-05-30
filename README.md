# A-Level Revision

An AI-powered revision platform for UK A-Level students covering **History**, **Biology**, and **Psychology**. Generates personalised quizzes and exam-style questions using Claude, with intelligent marking and gamified progression.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [User Guide](#user-guide)
- [Application Architecture](#application-architecture)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)

---

## Features

- **AI-Generated Quizzes** — Multiple choice, true/false, and one-word answer questions across 30+ topics
- **Exam Practice** — Realistic exam questions (4–20 marks) tailored to AQA, OCR, Edexcel, and WJEC boards
- **AI Marking** — Detailed feedback with mark breakdowns, strengths, improvements, and model answers
- **Gamified Ranks** — Earn points and progress through 5 ranks: Rookie, Patrol Officer, Detective, Sergeant, Captain
- **Dashboard Analytics** — Track accuracy, points, subject breakdowns, and recent activity
- **Wrong Answer Practice** — Retry questions you got wrong once you accumulate 5+
- **Saved Quizzes** — Save and replay quiz sets
- **Dark/Light Mode** — Theme toggle with system preference support

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui, Lucide Icons |
| Charts | Recharts |
| Database | SQLite + Drizzle ORM |
| Authentication | NextAuth.js (Credentials) |
| AI | Anthropic Claude SDK |
| Passwords | bcrypt |

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Installation

```bash
git clone <repo-url>
cd A-level-revision
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
ANTHROPIC_API_KEY=your_api_key_here
NEXTAUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=http://localhost:3000
```

### Database Setup

```bash
npx drizzle-kit push
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## User Guide

### 1. Register & Log In

Create an account with a username, display name, and password. You'll be redirected to the dashboard after logging in.

### 2. Dashboard

Your central hub showing:
- **Total points** and current rank with progress to next rank
- **Quizzes completed** and average accuracy
- **Subject breakdown** — per-subject stats for History, Biology, and Psychology
- **Quiz type accuracy** — how you perform on multiple choice vs true/false vs one-word
- **Recent activity** — your last 10 quiz and exam attempts

### 3. Quizzes

1. Navigate to **Quiz** from the navbar
2. Select a **subject** (History, Biology, or Psychology)
3. Choose a **quiz type** (Multiple Choice, True/False, or One Word)
4. Pick a **topic** from the available list
5. Click **Generate Quiz** — the AI creates 10 unique questions
6. Answer each question and submit
7. Review your results with explanations for each answer

**Points earned per question:**

| Type | Correct | Wrong |
|------|---------|-------|
| Multiple Choice | +10 | -3 |
| True/False | +5 | -2 |
| One Word | +15 | -5 |

### 4. Saved Quizzes

After completing a quiz, you can save it for later replay. Access saved quizzes from the **Saved Quizzes** page.

### 5. Wrong Answer Practice

Once you accumulate 5 or more wrong answers, a practice option appears letting you retry the questions you got wrong.

### 6. Exam Practice

1. Navigate to **Exam** from the navbar
2. Select your **subject**, **exam board**, **mark value** (4, 8, 12, 16, or 20), and **topic**
3. Click **Generate** — the AI creates a realistic exam question
4. Write your answer in the text area and submit
5. The AI marks your response and provides:
   - Mark breakdown by criterion
   - Identified strengths
   - Suggestions for improvement
   - A model paragraph
6. Use **Try Again** to retry the same question after reviewing feedback

**Exam points:** 5 points per mark awarded + 20 bonus points for a perfect score.

### 7. Ranks

Earn points through quizzes and exams to rank up:

| Rank | Points Required |
|------|----------------|
| Rookie | 0 |
| Patrol Officer | 500 |
| Detective | 2,000 |
| Sergeant | 5,000 |
| Captain | 10,000 |

Your rank badge is displayed in the navbar and on the dashboard.

---

## Application Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────┐
│                   Client (React)                │
│  ┌───────────┐  ┌──────────┐  ┌──────────────┐ │
│  │ Dashboard  │  │  Quiz UI │  │   Exam UI    │ │
│  └─────┬─────┘  └────┬─────┘  └──────┬───────┘ │
│        │              │               │         │
│        └──────────────┼───────────────┘         │
│                       │                         │
└───────────────────────┼─────────────────────────┘
                        │ HTTP (fetch)
┌───────────────────────┼─────────────────────────┐
│              Next.js API Routes                 │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐ │
│  │ /api/auth │  │/api/quiz │  │  /api/exam    │ │
│  └─────┬────┘  └────┬─────┘  └──────┬────────┘ │
│        │             │               │          │
│   ┌────┴────┐   ┌────┴────┐   ┌─────┴───────┐  │
│   │NextAuth │   │  AI Lib │   │   AI Lib    │  │
│   │(auth.ts)│   │(quiz.ts)│   │(exam/mark)  │  │
│   └────┬────┘   └────┬────┘   └─────┬───────┘  │
│        │             │               │          │
│        └─────────────┼───────────────┘          │
│                      │                          │
│              ┌───────┴────────┐                 │
│              │  Drizzle ORM   │                 │
│              │   (SQLite)     │                 │
│              └───────┬────────┘                 │
└──────────────────────┼──────────────────────────┘
                       │
              ┌────────┴────────┐
              │  Claude API     │
              │  (Anthropic)    │
              └─────────────────┘
```

### Directory Structure

```
src/
├── app/
│   ├── (auth)/                 # Public auth routes
│   │   ├── login/              # Sign-in page
│   │   └── register/           # Account creation page
│   ├── (app)/                  # Protected routes (require auth)
│   │   ├── dashboard/          # Stats, charts, recent activity
│   │   ├── quiz/
│   │   │   ├── page.tsx        # Quiz setup (subject/type/topic)
│   │   │   ├── active/         # Active quiz interface
│   │   │   ├── results/[attemptId]/  # Quiz results breakdown
│   │   │   └── saved/          # Saved quiz sets
│   │   └── exam/
│   │       ├── page.tsx        # Exam setup (subject/board/marks)
│   │       ├── [examId]/       # Exam writing interface
│   │       └── results/[attemptId]/  # AI marking feedback
│   ├── api/                    # API endpoints
│   │   ├── auth/[...nextauth]/ # NextAuth handlers
│   │   ├── register/           # User registration
│   │   ├── dashboard/          # Analytics data
│   │   ├── quiz/               # Quiz generation, submission, sets
│   │   └── exam/               # Exam generation, marking, history
│   ├── page.tsx                # Landing page
│   ├── layout.tsx              # Root layout with providers
│   └── globals.css             # Tailwind + global styles
├── components/
│   ├── ui/                     # shadcn/ui primitives (button, card, input, etc.)
│   ├── layout/
│   │   └── navbar.tsx          # Sticky nav with rank badge and user menu
│   ├── providers.tsx           # SessionProvider + ThemeProvider
│   ├── rank-badge.tsx          # SVG rank shield component
│   ├── study-video-modal.tsx   # Loading modal during AI generation
│   └── theme-toggle.tsx        # Dark/light mode switch
├── lib/
│   ├── ai/
│   │   ├── quiz.ts             # Quiz generation prompts and parsing
│   │   └── exam.ts             # Exam generation and marking prompts
│   ├── db/
│   │   ├── index.ts            # Drizzle client + SQLite connection
│   │   └── schema.ts           # Database table definitions
│   ├── anthropic.ts            # Claude client instance
│   ├── auth.ts                 # NextAuth configuration
│   ├── scoring.ts              # Point calculation logic
│   └── validators.ts           # Zod request validation schemas
├── data/
│   └── topics.ts               # Subject and topic definitions (30+ topics)
└── types/
    └── index.ts                # TypeScript interfaces and constants
```

### Route Groups

The app uses Next.js route groups to separate public and protected areas:

- **`(auth)`** — Login and register pages. Accessible without authentication.
- **`(app)`** — All application pages. Protected by a session check that redirects unauthenticated users to `/login`.

### Authentication Flow

1. User submits credentials via the login or register form
2. NextAuth validates against the `users` table using bcrypt
3. A JWT session is created containing the user ID, username, and display name
4. Protected routes check the session server-side and redirect if missing

### AI Integration

Three core AI functions powered by Claude (`claude-sonnet-4-20250514`):

| Function | Purpose |
|----------|---------|
| `generateQuizQuestions` | Creates 10 quiz questions with answers and explanations. Accepts previous question IDs to avoid duplicates. |
| `generateExamQuestion` | Produces a realistic exam question with a mark scheme matching the selected board style. |
| `markExamAnswer` | Marks a student's answer against the mark scheme, returning criterion-level feedback and a model paragraph. |

All AI responses are parsed as JSON and validated with Zod schemas before being stored in the database.

---

## Database Schema

```
┌──────────────┐     ┌────────────────┐     ┌──────────────┐
│    users     │     │  quizQuestions  │     │  quizSets    │
│──────────────│     │────────────────│     │──────────────│
│ id           │◄──┐ │ id             │  ┌──│ id           │
│ username     │   │ │ subject        │  │  │ userId       │
│ passwordHash │   │ │ topic          │  │  │ name         │
│ displayName  │   │ │ type           │  │  │ questionIds  │
│ totalPoints  │   │ │ question       │  │  │ createdAt    │
│ createdAt    │   │ │ correctAnswer  │  │  └──────────────┘
└──────────────┘   │ │ options (json) │  │
       │           │ │ explanation    │  │
       │           │ │ quizSetId      │──┘
       │           │ └────────────────┘
       │           │
       │     ┌─────┴──────────┐     ┌──────────────┐
       │     │  quizAttempts   │     │  quizAnswers  │
       │     │────────────────│     │──────────────│
       ├────►│ id             │◄────│ attemptId    │
       │     │ userId         │     │ questionId   │
       │     │ subject        │     │ userAnswer   │
       │     │ type           │     │ isCorrect    │
       │     │ correctCount   │     └──────────────┘
       │     │ totalQuestions  │
       │     │ pointsEarned   │
       │     └────────────────┘
       │
       │     ┌────────────────┐     ┌────────────────┐
       │     │ examQuestions   │     │  examAttempts   │
       │     │────────────────│     │────────────────│
       ├────►│ id             │◄────│ examQuestionId │
       │     │ userId         │     │ userId         │
       │     │ subject        │     │ userAnswer     │
       │     │ topic          │     │ marksAwarded   │
       │     │ examBoard      │     │ feedback (json)│
       │     │ marks          │     │ pointsEarned   │
       │     │ question       │     └────────────────┘
       │     │ markScheme     │
       │     └────────────────┘
       │
       │     ┌──────────────────┐
       └────►│ userPreferences  │
             │──────────────────│
             │ userId           │
             │ subject          │
             │ examBoard        │
             └──────────────────┘
```

---

## API Reference

### Authentication

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth sign-in, sign-out, session |
| `/api/register` | POST | Create a new user account |

### Quiz

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/quiz/generate` | POST | Generate 10 AI quiz questions |
| `/api/quiz/submit` | POST | Submit answers and calculate score |
| `/api/quiz/sets` | GET | List saved quiz sets |
| `/api/quiz/sets/[setId]` | GET | Load a specific saved quiz set |
| `/api/quiz/wrong-answers` | GET | Retrieve previously wrong answers |

### Exam

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/exam/generate` | POST | Generate an AI exam question |
| `/api/exam/mark` | POST | Submit answer for AI marking |
| `/api/exam/history` | GET | List previous exam attempts |

### Dashboard

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/dashboard` | GET | User stats, subject breakdowns, recent activity |

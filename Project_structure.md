# AI Auto Job Apply Platform (MERN + Gemini + Supabase) — Full Development Prompt

Build a production-ready AI-powered Auto Job Apply SaaS platform using the MERN stack, Gemini API, Supabase PostgreSQL, and Playwright automation.

The system should intelligently optimize resumes for each job description, auto-apply to jobs, track applications, and maximize ATS shortlist probability while keeping the user’s original resume unchanged forever. 

---

# Tech Stack (MANDATORY)

## Frontend

* React.js
* Vite
* TypeScript
* Tailwind CSS
* Shadcn UI
* Framer Motion
* Zustand / Redux Toolkit
* React Query (TanStack Query)

---

# Backend

* Node.js
* Express.js
* TypeScript
* REST API architecture
* JWT Authentication

---

# Database & Storage

Use:

* Supabase PostgreSQL
* Supabase Storage
* Supabase Auth (optional)
* Prisma ORM

---

# AI Integration

Use:

* Gemini 2.5 Pro API
* Gemini Flash API for fast operations

Gemini should handle:

* Resume optimization
* ATS analysis
* JD keyword extraction
* Cover letter generation
* Interview preparation
* Skill gap analysis
* AI scoring

---

# Automation Stack

Use:

* Playwright
* Puppeteer (fallback)
* Browser automation
* Form auto-fill
* Resume upload automation
* Retry logic
* CAPTCHA detection

---

# Main Product Flow

User uploads ORIGINAL resume → AI parses resume → User searches/imports job → AI compares JD vs resume → AI generates tailored resume copy → ATS score generated → System auto-applies using tailored resume → Application tracked in dashboard.

IMPORTANT:

The ORIGINAL resume must NEVER be modified.

Instead:

* Clone original resume
* Generate tailored version
* Save tailored resume separately

---

# Folder Structure

```txt
client/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   ├── store/
│   ├── layouts/
│   ├── utils/
│   ├── types/
│   └── lib/
│
server/
│
├── src/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── ai/
│   ├── automation/
│   ├── parsers/
│   ├── jobs/
│   ├── utils/
│   ├── config/
│   └── prisma/
```

---

# Authentication System

Build complete authentication.

Features:

* JWT login/signup
* Google OAuth
* Password hashing using bcrypt
* Refresh tokens
* Protected routes
* Session management
* Role-based access

User onboarding:

* Skills
* Experience
* Preferred roles
* Preferred locations
* Salary expectations

---

# Resume Management System

## Features

* Upload PDF/DOCX
* Resume parser
* Extract:

  * Skills
  * Experience
  * Projects
  * Education
  * Certifications
* Resume versioning
* Resume history
* Resume preview
* Resume export

Use:

* pdf-parse
* Mammoth.js
* OCR support if scanned

---

# AI Resume Tailoring Engine

Use Gemini API.

## AI Tasks

### 1. Resume vs JD Analysis

Extract:

* ATS keywords
* Missing skills
* Required tools
* Experience requirements

Generate:

* Match %
* ATS score
* Suggestions

---

### 2. Resume Optimization

AI should:

* Rewrite bullet points
* Improve action verbs
* Add keywords naturally
* Reorder sections
* Prioritize relevant projects
* Improve readability

Rules:

* Never fake experience
* Never invent projects
* Never add fake skills

---

# ATS Analysis Engine

Generate:

* ATS compatibility score
* Recruiter readability score
* Technical alignment score
* Missing keyword suggestions
* Resume strength analysis

UI Requirements:

* Progress bars
* Radar charts
* Improvement cards

---

# Job Aggregation System

Support:

* LinkedIn
* Greenhouse
* Lever
* Workday
* Indeed
* YC Jobs
* Wellfound

Features:

* Filters
* Remote jobs
* Internship/full-time
* Salary filters
* Visa sponsorship

---

# Auto Apply Engine

Use Playwright.

Automation Features:

* Open application pages
* Autofill forms
* Upload tailored resume
* Upload cover letter
* Fill personal details
* Handle multi-step forms
* Retry failed applications
* Save screenshots/logs

---

# AI Cover Letter Generator

Generate custom cover letters using:

* Resume
* JD
* Company information

Modes:

* Formal
* Startup
* Technical
* Concise

---

# Company Intelligence System

AI should:

* Research company
* Analyze hiring trends
* Extract company tech stack
* Generate interview prep
* Analyze company culture

---

# Smart Recommendation Engine

Recommend jobs using:

* Resume skills
* ATS probability
* Previous applications
* AI ranking
* Hiring trends

---

# Application Tracker

Build modern dashboard.

Track:

* Applied
* Pending
* Rejected
* OA Received
* Interview
* Offer

Views:

* Kanban
* Timeline
* Table
* Analytics

---

# Resume Builder

Drag-and-drop builder.

Templates:

* ATS
* FAANG
* Startup
* Minimal

Export:

* PDF
* DOCX

---

# Notifications System

Send:

* New job alerts
* ATS alerts
* Interview reminders
* Application updates

Integrations:

* Email
* Telegram
* Discord

---

# Admin Dashboard

Features:

* User analytics
* AI usage
* Revenue analytics
* Subscription management
* API monitoring
* Error tracking

---

# Database Schema (Supabase PostgreSQL)

## Users Table

```sql
id UUID PRIMARY KEY
name TEXT
email TEXT UNIQUE
password TEXT
skills TEXT[]
experience INTEGER
created_at TIMESTAMP
```

---

# Resumes Table

```sql
id UUID PRIMARY KEY
user_id UUID
original_resume_url TEXT
tailored_resume_url TEXT
company_name TEXT
role TEXT
ats_score INTEGER
created_at TIMESTAMP
```

---

# Jobs Table

```sql
id UUID PRIMARY KEY
title TEXT
company TEXT
jd_text TEXT
source TEXT
apply_link TEXT
salary TEXT
location TEXT
```

---

# Applications Table

```sql
id UUID PRIMARY KEY
user_id UUID
job_id UUID
resume_id UUID
status TEXT
applied_at TIMESTAMP
notes TEXT
```

---

# Prisma Models

Generate complete Prisma schema for:

* User
* Resume
* TailoredResume
* Job
* Application
* Subscription
* Notification
* InterviewPrep

---

# API Endpoints

## Auth

```txt
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

---

# Resume

```txt
POST /api/resume/upload
POST /api/resume/optimize
GET  /api/resume/history
```

---

# Jobs

```txt
GET  /api/jobs/search
POST /api/jobs/analyze
POST /api/jobs/auto-apply
```

---

# Applications

```txt
GET /api/applications
PATCH /api/applications/:id
```

---

# Gemini API Integration

Use environment variables.

```env
GEMINI_API_KEY=
```

Example features using Gemini:

```ts
- Resume optimization
- ATS scoring
- Cover letter generation
- Interview preparation
- JD analysis
```

---

# Supabase Integration

Use:

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
```

Store:

* Resumes
* PDFs
* Cover letters
* Generated assets

inside Supabase Storage.

---

# Frontend Pages

## Public

* Landing Page
* Features
* Pricing
* Login
* Signup

---

# Protected

* Dashboard
* Resume Manager
* Job Search
* ATS Analyzer
* Application Tracker
* AI Interview Prep
* Settings

---

# UI Design Requirements

Design should look like modern SaaS.

Style inspiration:

* Linear
* Notion
* Vercel
* Simplify
* Teal

Requirements:

* Dark/light mode
* Fully responsive
* Animated dashboards
* Clean cards
* Minimal UI

---

# Security

Implement:

* Rate limiting
* Helmet.js
* Secure JWT
* File validation
* Encryption
* CAPTCHA handling
* Anti-bot protection

---

# Subscription System

Use Stripe.

Plans:

## Free

* Limited AI requests
* Limited auto applies

## Pro

* Unlimited applications
* Premium ATS optimization
* Advanced AI

## Enterprise

* Team hiring tools
* Bulk applications

---

# Chrome Extension

Build extension for:

* One-click apply
* LinkedIn integration
* JD extraction
* Resume optimization popup

---

# AI Interview Preparation

Generate:

* HR questions
* Technical questions
* DSA problems
* System design questions
* Company-specific prep

---

# Deployment

Frontend:

* Vercel

Backend:

* Railway / Render

Database:

* Supabase

Automation workers:

* Docker containers

---

# Final Goal

Create an advanced AI career assistant platform combining features similar to:

* LinkedIn
* Huntr
* Teal
* LazyApply
* Simplify

with powerful AI personalization, ATS optimization, resume tailoring, and intelligent auto-apply automation.

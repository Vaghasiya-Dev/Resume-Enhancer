# Project Code Description

## Overview

This repository defines an AI-powered Auto Job Apply SaaS platform that: stores a user's original resume, analyzes job descriptions (JDs), generates tailored resume versions per JD (keeping the original unchanged), auto-applies to jobs, and tracks application status.

## High-level Architecture

- Frontend: React / Next.js or Vite + TypeScript + Tailwind CSS + Shadcn UI. State via Zustand/Redux Toolkit and data fetching via React Query.
- Backend: Node.js + TypeScript with Express/Next API routes. JWT auth and OAuth (Google).
- Database & Storage: Supabase PostgreSQL (Prisma ORM) for structured data; Supabase Storage for resume assets.
- AI: Gemini API (primary) for resume tailoring, ATS analysis, JD keyword extraction, cover letters, and interview prep.
- Automation: Playwright (primary) with Puppeteer fallback for auto-fill and multi-step application flows.

## Key Components (code areas)

- `client/src/components/` — UI components (Resume manager, Dashboard, Forms, Charts).
- `client/src/pages/` — Pages and routes (Landing, Dashboard, Resume Manager, Job Search).
- `client/src/services/` — Frontend API clients and wrappers for auth, resume, jobs, and analytics.
- `server/src/controllers/` — HTTP handlers for auth, resumes, jobs, and applications.
- `server/src/routes/` — Express route registration mapping endpoints to controllers.
- `server/src/services/ai/` or `server/src/ai/` — Gemini integration (prompting, parsing, retry/quotas).
- `server/src/automation/` — Playwright/Puppeteer scripts for filling applications and handling retries/CAPTCHA detection.
- `server/src/parsers/` — Resume parsers using `pdf-parse`, `mammoth`, and OCR helpers.
- `server/src/jobs/` — Background jobs/workers (automation tasks, retries, screenshotting, logs).
- `server/src/utils/` — Shared utilities: encryption, logging, validators, rate-limiting.
- `server/src/config/` — Environment and secrets management (GEMINI_API_KEY, SUPABASE keys, STRIPE keys).
- `prisma/` or `server/src/prisma/` — Prisma schema and DB client.

## Important Data Models

- `User`: id, name, email, hashed password, skills, preferences.
- `Resume`: id, userId, original_resume_url, metadata (parsed fields), versioning info.
- `TailoredResume`: id, resumeId, jobId, companyName, role, tailored_resume_url, ats_score.
- `Job`: id, title, company, jd_text, source, apply_link.
- `Application`: id, userId, jobId, resumeId, status, applied_at, logs.

## Core Workflows (code flow)

1. Upload original resume: frontend POST `/api/resume/upload` → `server/controllers/resume` saves file to Supabase Storage and creates `Resume` record. Parser service extracts fields asynchronously.
2. Job ingestion: jobs can be imported via scrapers or user-provided links; saved as `Job` records with `jd_text`.
3. Tailoring: POST `/api/resume/optimize` triggers AI service which:
   - Extracts ATS keywords from JD
   - Compares parsed resume data
   - Produces tailored bullet rewrites and a tailored resume asset
   - Stores tailored asset and `TailoredResume` record
4. ATS scoring: AI returns match %, keyword counts and improvement suggestions stored on `TailoredResume`.
5. Auto-apply: `/api/jobs/auto-apply` enqueues a job; worker uses Playwright to fill forms, upload tailored resume, and update `Application` with status and logs.

## API Endpoints (summary)

- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login (JWT)
- `POST /api/resume/upload` — Upload original resume
- `POST /api/resume/optimize` — Create tailored resume for a job
- `GET /api/resume/history` — List tailored versions
- `GET /api/jobs/search` — Search aggregated jobs
- `POST /api/jobs/auto-apply` — Start automation for a job
- `GET /api/applications` — List user applications

## Security & Rules (implementation notes)

- Never modify original resume asset; always create new tailored copies.
- Validate file uploads and scan for malicious content before storage.
- Encrypt stored files and use secure access policies for Supabase Storage.
- Implement rate limits around AI calls and automation to avoid being blocked.
- Log automation runs and save screenshots for debugging.

## Dev & Deployment Notes

- Env vars required: `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `STRIPE_*`.
- Backend: containerize automation workers (Docker) separate from API (to run Playwright reliably).
- CI: run linting, type checking, Prisma migrate, and basic integration tests before deploy.

## Where to start coding

1. Initialize `prisma` schema and run migrations.
2. Implement auth and resume upload endpoints + storage integration.
3. Add resume parser and basic parsed-field DB writes.
4. Implement minimal Gemini client wrapper and a simple `/optimize` flow.
5. Add Playwright worker scaffolding to perform a single simple auto-apply flow for one well-known site.

---

This file condenses the project goals and maps them to concrete code areas and workflows. Tell me if you want this expanded into a developer README, API spec, or starter template files.

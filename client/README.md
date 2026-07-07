# Client — Auto Job Apply (Multi-page React App)

This is a production-ready React + Vite TypeScript client for the Auto Job Apply platform.

## Features

All pages are protected by Clerk authentication:

- **Dashboard** — Overview of your applications and quick actions.
- **Resume Manager** — Upload, manage, and view your resumes with ATS scores.
- **Job Search** — Search and filter jobs from multiple job boards.
- **Auto-Apply Queue** — Track applications queued for automated submission.
- **Analytics** — View statistics on applications, interviews, and response rates.
- **Settings** — Manage account preferences and integrations.

## Auth (Clerk) — Protect all pages

1. Create a Clerk app at https://dashboard.clerk.com.
2. Copy your publishable key.
3. In `client`, create `.env` from `.env.example` and set key:

```bash
cd client
cp .env.example .env
```

PowerShell alternative:

```powershell
Set-Location "d:\Auto Job Apply\client"
Copy-Item .env.example .env
```

Then edit `.env`:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
```

Install Clerk SDK:

```bash
npm install @clerk/clerk-react
```

All client pages are now login-protected:

- Signed-out users see the Clerk sign-in screen.
- Signed-in users can access the dashboard and use the app.

## Tailwind CSS v4 Setup (exact steps)

```bash
cd client
npm install
npm install -D tailwindcss @tailwindcss/postcss postcss autoprefixer @tailwindcss/forms
```

Tailwind-related files:

- `tailwind.config.cjs`
- `postcss.config.cjs`
- `src/index.css`

## Run

```bash
npm run dev
```

The demo expects the server to run at `http://localhost:4000` (see `server/README.md`).

Use the Upload Resume form to POST files to `/api/resume/upload`.

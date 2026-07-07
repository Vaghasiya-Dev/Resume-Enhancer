# Auto Job Apply — Minimal Server Scaffold

This workspace contains a minimal TypeScript Express backend scaffold tailored to the project plan in `Project_desc.md` and `Project_structure.md`.

## Client (React + TypeScript + Tailwind CSS v4)

Quick start (client):

```bash
cd client
npm install
```

Install Tailwind CSS v4 tooling:

```bash
npm install -D tailwindcss @tailwindcss/postcss postcss autoprefixer @tailwindcss/forms
```

Start the client:

```bash
npm run dev
```

Notes:

- Tailwind entry file is `client/src/index.css`.
- PostCSS plugin is `@tailwindcss/postcss` in `client/postcss.config.cjs`.
- Tailwind content config is in `client/tailwind.config.cjs`.

Quick start (server):

1. Open a terminal in `server` and install dependencies:

```bash
cd server
npm install
```

2. Copy environment example and adjust values:

```bash
# PowerShell
Copy-Item .env.example .env

# Bash
cp .env.example .env
```

3. Initialize Prisma and run migrations (SQLite by default):

```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. Run dev server:

```bash
npm run dev
```

Endpoints:

- `GET /health` — health check
- `POST /api/auth/register` — { name?, email, password }
- `POST /api/auth/login` — { email, password }
- `POST /api/resume/upload` — form-data `file`, body `userId`

This scaffold is intentionally minimal — it provides a starting point for implementing the AI integration, Playwright workers, Supabase storage, and frontend.

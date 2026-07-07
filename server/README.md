# Server — Auto Job Apply (Complete Backend)

Complete Node.js + Express + Prisma backend for the Auto Job Apply platform.

## Features

- **Authentication** — Register/login with JWT tokens and bcrypt password hashing
- **Resume Management** — Upload, list, delete resumes with ATS score tracking
- **Job Search** — Browse and search jobs from multiple sources
- **Applications** — Track job applications with status management
- **Analytics** — User application statistics and trends
- **Auto-Apply Queue** — Manage queued applications for automated submission
- **Settings** — User preferences and account management

## Setup

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
cd server
npm install
```

### Environment

Create `.env` file:

```dotenv
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
PORT=4000
```

### Database

Run migrations and seed data:

```bash
npm run prisma migrate dev
npm run seed
```

Demo credentials:
- Email: `demo@example.com`
- Password: `password123`

## Running

**Development:**

```bash
npm run dev
```

Server runs at `http://localhost:4000`

**Production:**

```bash
npm run build
npm start
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |

#### Register

```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

Response:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "clk123...",
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

#### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "demo@example.com",
  "password": "password123"
}
```

Response: Same as register

### Resumes

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/resume/upload` | Upload new resume | No* |
| GET | `/api/resume` | Get user's resumes | Yes |
| GET | `/api/resume/:id` | Get single resume | Yes |
| DELETE | `/api/resume/:id` | Delete resume | Yes |
| GET | `/api/resume/:id/ats-score` | Get ATS score | Yes |

\* Upload can be done without auth (uses userId in body) or with auth

#### Upload Resume

```bash
POST /api/resume/upload
Content-Type: multipart/form-data

file: <resume.pdf>
userId: clk123... (or use Authorization header)
```

#### List Resumes

```bash
GET /api/resume?limit=10&offset=0
Authorization: Bearer <token>
```

### Jobs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/job` | Get all jobs (with search) |
| GET | `/api/job/:id` | Get single job |
| POST | `/api/job/search` | Advanced job search |

#### Get Jobs

```bash
GET /api/job?search=frontend&company=TechCorp&limit=10&offset=0
```

Query params:
- `search` — Search in title/description
- `company` — Filter by company
- `source` — Filter by source (LinkedIn, Indeed, etc.)
- `limit` — Results per page (default: 10)
- `offset` — Pagination offset (default: 0)

#### Search Jobs

```bash
POST /api/job/search
Content-Type: application/json

{
  "keywords": ["React", "TypeScript"],
  "companies": ["TechCorp", "StartupXYZ"],
  "minSalary": 100000,
  "maxSalary": 200000,
  "location": "Remote"
}
```

### Applications

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/application` | Create application | Yes |
| GET | `/api/application` | Get user's applications | Yes |
| GET | `/api/application/:id` | Get single application | Yes |
| PATCH | `/api/application/:id` | Update application | Yes |
| DELETE | `/api/application/:id` | Delete application | Yes |

#### Create Application

```bash
POST /api/application
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobId": "job-001",
  "resumeId": "clk123..."
}
```

Status values: `applied`, `interview`, `rejected`, `offered`

#### List Applications

```bash
GET /api/application?status=applied&limit=20&offset=0
Authorization: Bearer <token>
```

#### Update Application

```bash
PATCH /api/application/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "interview",
  "notes": "Received interview request"
}
```

### Analytics

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/analytics` | Get user stats | Yes |
| GET | `/api/analytics/dashboard` | Get dashboard analytics | Yes |

#### Get Statistics

```bash
GET /api/analytics
Authorization: Bearer <token>
```

Response:

```json
{
  "summary": {
    "totalApplications": 47,
    "appliedCount": 30,
    "interviewCount": 8,
    "rejectedCount": 6,
    "offeredCount": 3,
    "responseRate": 34,
    "atsScore": 82,
    "resumesCount": 3
  },
  "trends": {
    "last7Days": 5,
    "applicationsByStatus": { ... }
  }
}
```

### Queue

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/queue` | Get queued applications | Yes |
| GET | `/api/queue/stats` | Get queue statistics | Yes |
| POST | `/api/queue/:id/retry` | Retry failed application | Yes |
| POST | `/api/queue/pause` | Pause queue | Yes |
| POST | `/api/queue/resume` | Resume queue | Yes |

#### Get Queue

```bash
GET /api/queue?limit=20&offset=0
Authorization: Bearer <token>
```

Response includes:
- `queueStatus` — `pending`, `in_progress`, or `completed`
- `retryCount` — Number of failed attempts
- `nextRetryAt` — Scheduled retry time

### Settings

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/settings` | Get user settings | Yes |
| PATCH | `/api/settings` | Update settings | Yes |
| GET | `/api/settings/profile` | Get user profile | Yes |
| PATCH | `/api/settings/profile` | Update profile | Yes |

#### Get Settings

```bash
GET /api/settings
Authorization: Bearer <token>
```

Response:

```json
{
  "id": "clk123...",
  "userId": "clk456...",
  "autoApplyEnabled": false,
  "appliedJobsThreshold": 5,
  "resumeSelectionMode": "latest",
  "notificationsEnabled": true,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### Update Settings

```bash
PATCH /api/settings
Authorization: Bearer <token>
Content-Type: application/json

{
  "autoApplyEnabled": true,
  "appliedJobsThreshold": 10,
  "notificationsEnabled": true
}
```

## Database Schema

### User

```prisma
model User {
  id            String
  name          String?
  email         String @unique
  password      String
  skills        String?
  createdAt     DateTime
  resumes       Resume[]
  applications  Application[]
  settings      UserSettings?
}
```

### Resume

```prisma
model Resume {
  id               String
  userId           String
  originalUrl      String
  parsedMetadata   String?
  createdAt        DateTime
  tailoredResumes  TailoredResume[]
}
```

### Job

```prisma
model Job {
  id        String
  title     String
  company   String
  jdText    String
  source    String?
  applyLink String?
  createdAt DateTime
}
```

### Application

```prisma
model Application {
  id        String
  userId    String
  jobId     String
  resumeId  String
  status    String @default("pending")
  appliedAt DateTime
  notes     String?
}
```

### UserSettings

```prisma
model UserSettings {
  id                   String
  userId               String @unique
  autoApplyEnabled     Boolean @default(false)
  appliedJobsThreshold Int @default(5)
  resumeSelectionMode  String @default("latest")
  notificationsEnabled Boolean @default(true)
  createdAt            DateTime
  updatedAt            DateTime
}
```

## Development

### Scripts

```bash
npm run dev      # Start dev server with hot reload
npm run build    # Compile TypeScript
npm start        # Run compiled server
npm run seed     # Seed database with demo data
npm run prisma   # Prisma CLI access
```

### Adding Endpoints

1. Create controller in `src/controllers/`
2. Import and register in `src/routes/index.ts`
3. Run `npm run build` to verify TypeScript
4. Test endpoint with curl or Postman

### Database Migrations

```bash
npm run prisma migrate dev --name your_migration_name
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "descriptive error message"
}
```

HTTP Status Codes:
- `200` — Success
- `201` — Created
- `400` — Bad request
- `401` — Unauthorized
- `403` — Forbidden
- `404` — Not found
- `409` — Conflict (e.g., already exists)
- `500` — Server error

## Security

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens expire in 7 days
- All protected routes require valid JWT token
- Foreign key constraints enforced at database level
- Input validation on all endpoints

## Performance

- SQLite for development (easy setup)
- Consider PostgreSQL for production
- Add indexing on frequently queried fields
- Implement caching for jobs and job search

## TODO

- [ ] Integrate real job board APIs (LinkedIn, Indeed, etc.)
- [ ] Implement auto-apply job queue worker
- [ ] Add email notifications
- [ ] Add resume parsing with CV parsing API
- [ ] Implement rate limiting
- [ ] Add audit logging
- [ ] Migrate to PostgreSQL for production
- [ ] Add API documentation (Swagger/OpenAPI)

# Resume Manager - View & Download Guide

## Overview

The Resume Manager page now has **full functionality** for viewing, downloading, uploading, and deleting resumes with the following features:

✅ **View Resume** — Open resumes in a modal viewer  
✅ **Download Resume** — Save resumes to your computer  
✅ **Upload Resume** — Add new resumes (PDF/DOCX)  
✅ **Delete Resume** — Remove resumes you no longer need  
✅ **ATS Score** — See ATS compatibility scores  
✅ **Real-time List** — Fetches from backend API  

## How It Works

### Architecture

```
Frontend (React)
    ↓
Client Service Layer (resumeService.ts)
    ↓
Axios API Client
    ↓
Backend Express API (port 4000)
    ↓
Prisma ORM + SQLite Database
    ↓
Static File Server (storage/uploads/)
```

### Components

1. **ResumeManagerPage.tsx** — Main page with auth check, resume list, upload form
2. **ResumeViewerModal.tsx** — Modal component for viewing PDFs or files
3. **resumeService.ts** — API service with methods for all resume operations
4. **Backend API** — `/api/resume/*` endpoints

## Getting Started

### Prerequisites

1. **Backend running** at `http://localhost:4000`
   ```bash
   cd server && npm run dev
   ```

2. **Client running** at `http://localhost:5173`
   ```bash
   cd client && npm run dev
   ```

### First Time Setup

When you first visit the Resume Manager page:

1. You'll see an authentication required screen
2. Click **"Create Demo User"** button
3. This creates a backend account and stores the JWT token in localStorage
4. You're now authenticated and can upload/view resumes

## Features

### View Resume

Click the **View** button on any resume to open it in a modal:

- **PDF Files** — Displayed inline using iframe
- **Other Files** — Shows file preview with download option
- **Close Button** — Click outside modal or "Close" button to dismiss

### Download Resume

Click the **Download** button to save resume to your computer:

- Downloaded as `resume-{resumeId}.pdf`
- Works with any file type (PDF, DOCX, etc.)
- Saved to your browser's default downloads folder

### Upload Resume

**Form:**
1. Select file (PDF/DOCX/DOC)
2. Click "Upload Resume"
3. Shows uploading status
4. Auto-refreshes list on success

**Supported formats:**
- `.pdf` — PDF documents
- `.docx` — Microsoft Word
- `.doc` — Microsoft Word (legacy)

**Validation:**
- File size limit: 10MB
- File type checked by extension
- Proper error messages on failure

### Delete Resume

Click **Delete** to remove a resume:

1. Confirmation dialog appears
2. Click OK to permanently delete
3. List auto-refreshes
4. File removed from server

### File Storage

Uploaded files are stored at:
```
server/storage/uploads/
```

Each file gets a unique ID. Files are served by the Express static middleware:
```
http://localhost:4000/storage/uploads/{filename}
```

## API Endpoints

### List Resumes

```bash
GET /api/resume?limit=10&offset=0
Authorization: Bearer <token>
```

Response:
```json
{
  "resumes": [
    {
      "id": "clk...",
      "userId": "clk...",
      "originalUrl": "/storage/uploads/filename.pdf",
      "parsedMetadata": null,
      "createdAt": "2026-05-14T...",
      "atsScore": 82,
      "tailoredCount": 0
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0
}
```

### Upload Resume

```bash
POST /api/resume/upload
Content-Type: multipart/form-data

file: <binary>
userId: clk... (optional if using auth token)
```

Response:
```json
{
  "resume": {
    "id": "clk...",
    "userId": "clk...",
    "originalUrl": "/storage/uploads/filename.pdf",
    "parsedMetadata": null,
    "createdAt": "2026-05-14T..."
  }
}
```

### Download Resume

The download works by:
1. Fetching the file path from resume metadata
2. Creating a blob URL
3. Triggering browser download

No special API endpoint needed - uses static file serving.

### Delete Resume

```bash
DELETE /api/resume/:id
Authorization: Bearer <token>
```

Response:
```json
{
  "message": "resume deleted"
}
```

### Get ATS Score

```bash
GET /api/resume/:id/ats-score
Authorization: Bearer <token>
```

Response:
```json
{
  "resumeId": "clk...",
  "atsScore": 82,
  "average": "78%",
  "bestMatch": "95%"
}
```

## Authentication Flow

### Demo User Creation

When you click "Create Demo User":

1. Sends POST to `/api/auth/register` with random email
2. Backend creates new user and returns JWT token
3. Token stored in `localStorage.setItem("token", token)`
4. User ID stored in `localStorage.setItem("autoJobApplyUserId", userId)`
5. Component detects auth and shows resume list

### Token Usage

All API calls include the token:

```typescript
Authorization: Bearer {token}
```

Token is automatically included by `resumeService.ts`:

```typescript
const response = await api.get("/resume", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});
```

## Troubleshooting

### "Backend Authentication Required" Screen

**Problem:** You see the auth screen with "Create Demo User" button

**Solutions:**
1. Click "Create Demo User" button
2. Wait for success message
3. Page should auto-refresh
4. If not, refresh page manually

### Download Not Working

**Problem:** Download button doesn't download file

**Causes & Solutions:**
1. **Network error** — Check if backend is running on port 4000
2. **File not found** — Check browser console for 404 error
3. **CORS issue** — Verify backend has CORS enabled
4. **Wrong path** — Check resume.originalUrl in DB

**Debug:**
```bash
# Check if file exists
ls server/storage/uploads/

# Test download directly in browser
http://localhost:4000/storage/uploads/{filename}
```

### View/Modal Not Opening

**Problem:** Click View button but modal doesn't appear

**Solutions:**
1. Check browser console for errors
2. Verify file path is correct: `resume.originalUrl`
3. Test with a PDF file first (PDFs display inline)
4. Check firewall/CORS settings

### Upload Failed

**Problem:** Upload returns error

**Errors & Solutions:**

| Error | Solution |
|-------|----------|
| "no file uploaded" | Select a file before uploading |
| "userId required" | Click "Create Demo User" first |
| "invalid userId" | Create a new demo user |
| File too large | Upload files under 10MB |
| Wrong format | Use PDF, DOCX, or DOC files |

### Token Expired

**Problem:** API returns 401 Unauthorized

**Solution:**
1. Click logout/sign-out
2. Sign back in with Clerk
3. On Resume Manager, click "Create Demo User" again
4. New token will be stored

## Performance Tips

### Large Resumes

If uploading large PDFs (>5MB):
1. Resume display may be slow
2. Consider compressing PDFs
3. Or create a separate resume viewer with pagination

### Many Resumes

If you have many resumes:
1. List is paginated (limit: 10)
2. Pagination not yet implemented in UI
3. Consider archiving old resumes

### Download Large Files

If downloads timeout:
1. Increase backend timeout settings
2. Use CDN or S3 for file storage
3. Compress files before upload

## Production Considerations

### File Storage

**Current (Development):**
```
server/storage/uploads/  (local filesystem)
```

**Production Options:**
1. **S3 / AWS** — Cloud file storage
2. **Google Cloud** — Firebase Storage
3. **Cloudinary** — Image/file hosting
4. **MinIO** — Self-hosted S3 compatible

### Security

**Current gaps:**
1. ❌ No file validation (type/size enforcement)
2. ❌ Files stored with predictable names
3. ❌ No encryption at rest

**Improvements needed:**
1. ✅ Add virus scanning (ClamAV)
2. ✅ Encrypt files at rest
3. ✅ Use random file names + encryption
4. ✅ Add rate limiting on uploads
5. ✅ Validate file MIME types server-side

### Database

**Current:**
- SQLite (dev only, not for production)

**Production:**
- PostgreSQL or MySQL
- Add indexes on userId, createdAt
- Archive old resumes

## Code Examples

### Fetch and Display Resumes

```typescript
import { resumeService } from '../services/resumeService';

// Fetch resumes
const data = await resumeService.listResumes();
console.log(data.resumes);

// Download a resume
await resumeService.downloadResumeByPath(
  resume.originalUrl,
  'my-resume.pdf'
);

// Delete a resume
await resumeService.deleteResume(resumeId);
```

### Add Resume Features

```typescript
// Get ATS score for a resume
const ats = await resumeService.getATSScore(resumeId);
console.log(`ATS: ${ats.atsScore}%`);

// Upload with progress tracking (future enhancement)
// const response = await resumeService.uploadResumeWithProgress(file, (progress) => {
//   console.log(`Uploaded: ${progress}%`);
// });
```

### Custom Upload Handler

```typescript
const handleCustomUpload = async (e: React.FormEvent) => {
  const file = (e.target as HTMLFormElement).elements['file'].files[0];
  
  try {
    const response = await resumeService.uploadResume(file);
    console.log('Uploaded:', response.resume);
    // Refresh list
    fetchResumes();
  } catch (error) {
    console.error('Upload failed:', error);
  }
};
```

## Testing

### Manual Testing Checklist

- [ ] Create demo user
- [ ] Upload PDF resume
- [ ] Upload DOCX resume
- [ ] View each resume in modal
- [ ] Download each resume
- [ ] Delete a resume (confirm delete)
- [ ] Try uploading >10MB file (should fail)
- [ ] Try uploading .txt file (should fail)
- [ ] Refresh page (list persists)
- [ ] Open in new tab (shares token)

### API Testing

```bash
# Get auth token
TOKEN=$(curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","name":"Test"}' \
  | jq -r '.token')

# List resumes
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/api/resume

# Upload resume
curl -F "file=@resume.pdf" \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/api/resume/upload

# Download file directly
curl -O http://localhost:4000/storage/uploads/filename.pdf
```

## Future Enhancements

- [ ] Resume parsing with external API (extract skills, experience)
- [ ] Multiple resume versions with tailor feature
- [ ] Resume comparison tool
- [ ] OCR for scanned resumes
- [ ] Resume templates
- [ ] Bulk operations (delete multiple)
- [ ] Search/filter resumes
- [ ] Resume sharing links
- [ ] Resume formatting preview
- [ ] Integration with LinkedIn
- [ ] Automatic resume updates from LinkedIn
- [ ] Resume keyword optimization suggestions

## Support

For issues:
1. Check browser console (F12 → Console tab)
2. Check backend logs: `npm run dev`
3. Verify files exist: `ls server/storage/uploads/`
4. Check network tab (F12 → Network) for failed requests
5. Verify tokens: `localStorage.getItem('token')`

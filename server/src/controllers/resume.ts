import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { Prisma, PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { PDFParse } from "pdf-parse";
import { geminiService } from "../services/ai/gemini";
import jwt from "jsonwebtoken";

async function parsePdfText(fileBuffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: fileBuffer });
  try {
    const textResult = await parser.getText();
    return textResult.text;
  } finally {
    await parser.destroy();
  }
}


const prisma = new PrismaClient();
const router = Router();

const storageDir = path.join(process.cwd(), "storage");
if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir);
const uploadsDir = path.join(storageDir, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const upload = multer({ dest: uploadsDir });

// Upload and Parse Resume
router.post("/upload", upload.single("file"), async (req, res) => {
  const file = req.file as Express.Multer.File | undefined;
  if (!file) return res.status(400).json({ error: "no file uploaded" });

  // Dynamically resolve userId (from request body OR Authorization header)
  let resolvedUserId = req.body.userId;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev") as any;
      resolvedUserId = decoded.userId;
    } catch {
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.sub) {
        resolvedUserId = decoded.sub;
      }
    }
  }

  if (!resolvedUserId) {
    return res.status(400).json({ error: "userId or active auth session required" });
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: String(resolvedUserId) } });
    if (!user) {
      return res.status(400).json({
        error: "invalid userId: user does not exist. Register/login first.",
      });
    }

    // 1. Read file and extract text if PDF
    let parsedText = "";
    try {
      const fileBuffer = fs.readFileSync(file.path);
      const isPdf = file.mimetype === "application/pdf" || 
                    file.originalname.toLowerCase().endsWith(".pdf") || 
                    (fileBuffer.length >= 4 && fileBuffer.toString("utf8", 0, 4) === "%PDF");
      if (isPdf) {
        parsedText = await parsePdfText(fileBuffer);
      } else {
        // Fallback for .txt or other formats
        parsedText = fileBuffer.toString("utf8");
      }
    } catch (parseError) {
      console.warn("Could not parse file text contents directly:", parseError);
    }

    // Rename the file to have its original extension
    const extension = path.extname(file.originalname) || ".pdf";
    const filenameWithExt = `${file.filename}${extension}`;
    const newPath = path.join(uploadsDir, filenameWithExt);
    fs.renameSync(file.path, newPath);

    const storedPath = `/storage/uploads/${filenameWithExt}`;

    // 2. Call Gemini API to extract structured resume metadata
    let parsedMetadata = null;
    if (parsedText.trim()) {
      try {
        const extracted = await geminiService.parseResume(parsedText);
        parsedMetadata = JSON.stringify(extracted);
      } catch (geminiError) {
        console.error("Gemini metadata extraction failed:", geminiError);
      }
    }

    // Create Resume record in DB
    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        originalUrl: storedPath,
        parsedMetadata: parsedMetadata,
      },
    });

    res.status(201).json({ resume });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Resume vs JD Optimize
router.post("/optimize", authMiddleware, async (req: AuthRequest, res) => {
  const { resumeId, jobId, jdText: customJdText } = req.body;
  const userId = req.userId;

  if (!resumeId) return res.status(400).json({ error: "resumeId is required" });

  try {
    const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume || resume.userId !== userId) {
      return res.status(404).json({ error: "resume not found or not owned by user" });
    }

    let jdText = customJdText || "";
    let companyName = req.body.companyName || "Target Company";
    let roleName = req.body.role || "Target Role";

    // If jobId is provided, load the JD from database
    if (jobId) {
      const job = await prisma.job.findUnique({ where: { id: jobId } });
      if (job) {
        jdText = job.jdText;
        companyName = job.company;
        roleName = job.title;
      }
    }

    if (!jdText.trim()) {
      return res.status(400).json({ error: "job description text is required" });
    }

    // Extract raw text of resume if possible
    let resumeText = "";
    const fullPath = path.join(process.cwd(), resume.originalUrl);
    if (fs.existsSync(fullPath)) {
      const fileBuffer = fs.readFileSync(fullPath);
      const isPdf = fileBuffer.length >= 4 && fileBuffer.toString("utf8", 0, 4) === "%PDF";
      if (isPdf) {
        resumeText = await parsePdfText(fileBuffer);
      } else {
        resumeText = fileBuffer.toString("utf8");
      }
    } else {
      // Fallback: use parsed metadata skills and experience
      resumeText = resume.parsedMetadata || "";
    }

    // Run Gemini ATS analysis
    const analysis = await geminiService.analyzeAts(resumeText, jdText);

    // Run Gemini Resume tailoring
    const tailoredData = await geminiService.tailorResume(resumeText, jdText);

    // Create tailored markdown file
    const tailoredFilename = `tailored-${resumeId}-${Date.now()}.md`;
    const tailoredPath = path.join(uploadsDir, tailoredFilename);
    const markdownContent = `
# Tailored Resume Summary
${tailoredData.summary}

# Bullet Point Optimizations
${tailoredData.experienceBullets.map(b => `- **Original:** ${b.original}\n  - **Tailored:** ${b.tailored}`).join("\n\n")}
    `;
    fs.writeFileSync(tailoredPath, markdownContent, "utf8");

    const tailoredUrl = `/storage/uploads/${tailoredFilename}`;

    // Store in DB
    const tailoredResume = await prisma.tailoredResume.create({
      data: {
        resumeId: resume.id,
        jobId: jobId || null,
        companyName,
        role: roleName,
        tailoredUrl,
        atsScore: analysis.atsScore,
        technicalMatch: analysis.technicalMatch,
        matchedKeywords: JSON.stringify(analysis.matchedKeywords),
        missingKeywords: JSON.stringify(analysis.missingKeywords),
        suggestions: JSON.stringify(analysis.suggestions),
      },
    });

    res.json({
      tailoredResume,
      analysis,
      tailoredData,
    });
  } catch (err: any) {
    console.error("Optimization failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Generate Tailored Cover Letter
router.post("/cover-letter", authMiddleware, async (req: AuthRequest, res) => {
  const { resumeId, jobId, jdText: customJdText, companyName, role, tone = "Professional" } = req.body;
  const userId = req.userId;

  if (!resumeId) return res.status(400).json({ error: "resumeId is required" });

  try {
    const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume || resume.userId !== userId) {
      return res.status(404).json({ error: "resume not found" });
    }

    let jdText = customJdText || "";
    let finalCompany = companyName || "Target Company";
    let finalRole = role || "Target Role";

    if (jobId) {
      const job = await prisma.job.findUnique({ where: { id: jobId } });
      if (job) {
        jdText = job.jdText;
        finalCompany = job.company;
        finalRole = job.title;
      }
    }

    let resumeText = "";
    const fullPath = path.join(process.cwd(), resume.originalUrl);
    if (fs.existsSync(fullPath)) {
      const fileBuffer = fs.readFileSync(fullPath);
      const isPdf = fileBuffer.length >= 4 && fileBuffer.toString("utf8", 0, 4) === "%PDF";
      if (isPdf) {
        resumeText = await parsePdfText(fileBuffer);
      } else {
        resumeText = fileBuffer.toString("utf8");
      }
    } else {
      resumeText = resume.parsedMetadata || "";
    }

    const coverLetter = await geminiService.generateCoverLetter(
      resumeText,
      jdText,
      finalCompany,
      finalRole,
      tone
    );

    // Save to TailoredResume if it exists
    try {
      const latestTailored = await prisma.tailoredResume.findFirst({
        where: {
          resumeId,
          jobId: jobId || null,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      if (latestTailored) {
        await prisma.tailoredResume.update({
          where: { id: latestTailored.id },
          data: { coverLetter },
        });
      }
    } catch (dbErr) {
      console.warn("Could not save cover letter to TailoredResume:", dbErr);
    }

    res.json({ coverLetter });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Generate Technical & HR Interview Prep Guide
router.post("/interview-prep", authMiddleware, async (req: AuthRequest, res) => {
  const { resumeId, jobId, jdText: customJdText, companyName, role } = req.body;
  const userId = req.userId;

  if (!resumeId) return res.status(400).json({ error: "resumeId is required" });

  try {
    const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume || resume.userId !== userId) {
      return res.status(404).json({ error: "resume not found" });
    }

    let jdText = customJdText || "";
    let finalCompany = companyName || "Target Company";
    let finalRole = role || "Target Role";

    if (jobId) {
      const job = await prisma.job.findUnique({ where: { id: jobId } });
      if (job) {
        jdText = job.jdText;
        finalCompany = job.company;
        finalRole = job.title;
      }
    }

    let resumeText = "";
    const fullPath = path.join(process.cwd(), resume.originalUrl);
    if (fs.existsSync(fullPath)) {
      const fileBuffer = fs.readFileSync(fullPath);
      const isPdf = fileBuffer.length >= 4 && fileBuffer.toString("utf8", 0, 4) === "%PDF";
      if (isPdf) {
        resumeText = await parsePdfText(fileBuffer);
      } else {
        resumeText = fileBuffer.toString("utf8");
      }
    } else {
      resumeText = resume.parsedMetadata || "";
    }

    const prepData = await geminiService.generateInterviewPrep(
      resumeText,
      jdText,
      finalCompany,
      finalRole
    );

    // Save to TailoredResume if it exists
    try {
      const latestTailored = await prisma.tailoredResume.findFirst({
        where: {
          resumeId,
          jobId: jobId || null,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      if (latestTailored) {
        await prisma.tailoredResume.update({
          where: { id: latestTailored.id },
          data: { interviewPrep: JSON.stringify(prepData) },
        });
      }
    } catch (dbErr) {
      console.warn("Could not save interview prep to TailoredResume:", dbErr);
    }

    res.json(prepData);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get all resumes for authenticated user
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;
  const { limit = 10, offset = 0 } = req.query;

  try {
    const resumes = await prisma.resume.findMany({
      where: { userId },
      take: Number(limit),
      skip: Number(offset),
      orderBy: { createdAt: "desc" },
      include: {
        tailoredResumes: {
          orderBy: { atsScore: "desc" },
          take: 1,
        },
      },
    });

    const total = await prisma.resume.count({ where: { userId } });

    const resumesWithStats = resumes.map((r) => ({
      ...r,
      atsScore: r.tailoredResumes.length > 0 ? r.tailoredResumes[0].atsScore : null,
      tailoredCount: r.tailoredResumes.length,
    }));

    res.json({
      resumes: resumesWithStats,
      total,
      limit: Number(limit),
      offset: Number(offset),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get all tailored/optimized resumes history for the authenticated user
router.get("/history", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;
  try {
    const history = await prisma.tailoredResume.findMany({
      where: {
        resume: {
          userId: userId,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    res.json({ history });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a tailored resume history entry
router.delete("/tailored/:id", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const tailored = await prisma.tailoredResume.findUnique({
      where: { id },
      include: { resume: true },
    });

    if (!tailored) {
      return res.status(404).json({ error: "Tailored resume not found" });
    }

    if (tailored.resume.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    // Delete static file if it exists
    if (tailored.tailoredUrl && tailored.tailoredUrl.startsWith("/storage/uploads/")) {
      const filePath = path.join(process.cwd(), tailored.tailoredUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await prisma.tailoredResume.delete({
      where: { id },
    });

    res.json({ message: "Optimization history entry deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get single resume
router.get("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const resume = await prisma.resume.findUnique({
      where: { id },
      include: {
        tailoredResumes: true,
      },
    });

    if (!resume) {
      return res.status(404).json({ error: "resume not found" });
    }

    if (resume.userId !== userId) {
      return res.status(403).json({ error: "resume not owned by user" });
    }

    res.json(resume);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete resume
router.delete("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const resume = await prisma.resume.findUnique({
      where: { id },
    });

    if (!resume) {
      return res.status(404).json({ error: "resume not found" });
    }

    if (resume.userId !== userId) {
      return res.status(403).json({ error: "resume not owned by user" });
    }

    await prisma.tailoredResume.deleteMany({
      where: { resumeId: id },
    });

    if (resume.originalUrl && resume.originalUrl.startsWith("/storage/uploads/")) {
      const filePath = path.join(process.cwd(), resume.originalUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await prisma.resume.delete({ where: { id } });

    res.json({ message: "resume deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get resume ATS score
router.get("/:id/ats-score", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const resume = await prisma.resume.findUnique({
      where: { id },
      include: {
        tailoredResumes: {
          orderBy: { atsScore: "desc" },
          take: 1,
        },
      },
    });

    if (!resume) {
      return res.status(404).json({ error: "resume not found" });
    }

    if (resume.userId !== userId) {
      return res.status(403).json({ error: "resume not owned by user" });
    }

    const atsScore = resume.tailoredResumes.length > 0 ? resume.tailoredResumes[0].atsScore : null;

    res.json({
      resumeId: id,
      atsScore: atsScore || 0,
      average: "78%",
      bestMatch: "95%",
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

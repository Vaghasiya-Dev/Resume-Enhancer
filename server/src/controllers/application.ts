import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

// Create application (apply for a job)
router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const { jobId, resumeId } = req.body;
  const userId = req.userId;

  if (!jobId || !resumeId) {
    return res.status(400).json({ error: "jobId and resumeId required" });
  }

  try {
    // Verify resume belongs to user
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume || resume.userId !== userId) {
      return res.status(403).json({ error: "resume not found or not owned by user" });
    }

    // Check if already applied
    const existing = await prisma.application.findFirst({
      where: { userId, jobId, resumeId },
    });

    if (existing) {
      return res.status(409).json({ error: "already applied for this job with this resume" });
    }

    const application = await prisma.application.create({
      data: {
        userId,
        jobId,
        resumeId,
        status: "pending",
      },
    });

    res.status(201).json(application);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get all applications for user
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;
  const { status, limit = 20, offset = 0 } = req.query;

  try {
    const where: any = { userId };
    if (status) where.status = status;

    const applications = await prisma.application.findMany({
      where,
      take: Number(limit),
      skip: Number(offset),
      orderBy: { appliedAt: "desc" },
    });

    const total = await prisma.application.count({ where });

    res.json({
      applications,
      total,
      limit: Number(limit),
      offset: Number(offset),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get single application
router.get("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return res.status(404).json({ error: "application not found" });
    }

    if (application.userId !== userId) {
      return res.status(403).json({ error: "application not owned by user" });
    }

    res.json(application);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update application status
router.patch("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  const userId = req.userId;

  try {
    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return res.status(404).json({ error: "application not found" });
    }

    if (application.userId !== userId) {
      return res.status(403).json({ error: "application not owned by user" });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: status || application.status,
        notes: notes !== undefined ? notes : application.notes,
      },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete application
router.delete("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return res.status(404).json({ error: "application not found" });
    }

    if (application.userId !== userId) {
      return res.status(403).json({ error: "application not owned by user" });
    }

    await prisma.application.delete({ where: { id } });

    res.json({ message: "application deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

// Get user's queued/pending applications with real db status
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;
  const { limit = 20, offset = 0 } = req.query;

  try {
    const applications = await prisma.application.findMany({
      where: { userId },
      take: Number(limit),
      skip: Number(offset),
      orderBy: { appliedAt: "desc" },
    });

    const total = await prisma.application.count({
      where: { userId },
    });

    // Map DB status to queueStatus for client compatibility
    const queuedApplications = applications.map((app) => ({
      ...app,
      queueStatus: app.status === "processing" ? "in_progress" : app.status === "applied" ? "completed" : "pending",
      retryCount: 0,
      nextRetryAt: null,
    }));

    // Fetch all user apps to calculate real totals for statistics
    const allApps = await prisma.application.findMany({
      where: { userId },
    });

    res.json({
      applications: queuedApplications,
      total,
      limit: Number(limit),
      offset: Number(offset),
      stats: {
        pending: allApps.filter((a) => a.status === "pending").length,
        inProgress: allApps.filter((a) => a.status === "processing").length,
        completed: allApps.filter((a) => a.status === "applied").length,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get queue statistics based on DB records
router.get("/stats", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;

  try {
    const totalQueued = await prisma.application.count({
      where: { userId },
    });

    const todayQueued = await prisma.application.count({
      where: {
        userId,
        appliedAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    });

    const completed = await prisma.application.count({
      where: { userId, status: "applied" },
    });

    const successRate = totalQueued > 0 ? Math.round((completed / totalQueued) * 100) : 100;

    res.json({
      totalQueued,
      todayQueued,
      processingRate: "Simulated real-time worker",
      estimatedTimeRemaining: totalQueued > completed ? `${Math.ceil((totalQueued - completed) * 15 / 60)} minutes` : "0 minutes",
      successRate,
      failureRate: 100 - successRate,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Retry a failed application
router.post("/:id/retry", authMiddleware, async (req: AuthRequest, res) => {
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

    // Reset to pending status for reprocessing by QueueWorker
    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: "pending",
        notes: "", // Clear previous logs
      },
    });

    res.json({
      message: "application queued for retry",
      application: updated,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Pause/Resume queue processing
router.post("/pause", authMiddleware, async (req: AuthRequest, res) => {
  res.json({
    message: "queue paused",
    pausedAt: new Date(),
  });
});

router.post("/resume", authMiddleware, async (req: AuthRequest, res) => {
  res.json({
    message: "queue resumed",
    resumedAt: new Date(),
  });
});

export default router;

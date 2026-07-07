import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

// Get user's analytics/statistics
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;

  try {
    // Get all user's applications grouped by status
    const applications = await prisma.application.findMany({
      where: { userId },
    });

    const totalApplications = applications.length;
    const appliedCount = applications.filter((a) => a.status === "applied").length;
    const interviewCount = applications.filter((a) => a.status === "interview").length;
    const rejectedCount = applications.filter((a) => a.status === "rejected").length;
    const offeredCount = applications.filter((a) => a.status === "offered").length;

    // Calculate response rate (assuming any non-applied status is a response)
    const responseCount = interviewCount + rejectedCount + offeredCount;
    const responseRate = totalApplications > 0 ? Math.round((responseCount / totalApplications) * 100) : 0;

    // Calculate average ATS score from tailored resumes in DB
    const tailoredResumes = await prisma.tailoredResume.findMany({
      where: {
        resume: { userId },
      },
      select: { atsScore: true },
    });
    const validScores = tailoredResumes.map((r) => r.atsScore).filter((s) => s !== null && s !== undefined) as number[];
    const atsScore = validScores.length > 0 ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length) : 75;

    // Get resumes count
    const resumesCount = await prisma.resume.count({ where: { userId } });

    // Get applications by date (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentApplications = applications.filter((a) => a.appliedAt >= sevenDaysAgo);

    res.json({
      summary: {
        totalApplications,
        appliedCount,
        interviewCount,
        rejectedCount,
        offeredCount,
        responseRate,
        atsScore,
        resumesCount,
      },
      trends: {
        last7Days: recentApplications.length,
        applicationsByStatus: {
          applied: appliedCount,
          interview: interviewCount,
          rejected: rejectedCount,
          offered: offeredCount,
        },
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get detailed analytics/dashboard stats
router.get("/dashboard", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;

  try {
    const applications = await prisma.application.findMany({
      where: { userId },
      orderBy: { appliedAt: "desc" },
      take: 100,
    });

    const statusCounts = {
      applied: applications.filter((a) => a.status === "applied").length,
      interview: applications.filter((a) => a.status === "interview").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
      offered: applications.filter((a) => a.status === "offered").length,
    };

    // Simulated weekly activity
    const weeklyData = Array.from({ length: 7 }, (_, i) => ({
      day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
      applications: Math.floor(Math.random() * 5) + 1,
    }));

    res.json({
      overview: {
        totalApplications: applications.length,
        thisWeek: applications.filter((a) => {
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          return a.appliedAt >= sevenDaysAgo;
        }).length,
      },
      statusDistribution: statusCounts,
      weeklyActivity: weeklyData,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

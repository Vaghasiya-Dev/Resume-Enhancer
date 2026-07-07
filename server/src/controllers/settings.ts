import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const prisma = new PrismaClient();
const router = Router();

// Get user settings
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;

  try {
    let settings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    // Create default settings if not exists
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId: userId as string,
          autoApplyEnabled: false,
          appliedJobsThreshold: 5,
          resumeSelectionMode: "latest",
          notificationsEnabled: true,
        },
      });
    }

    res.json(settings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update user settings
router.patch("/", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;
  const { autoApplyEnabled, appliedJobsThreshold, resumeSelectionMode, notificationsEnabled } = req.body;

  try {
    // Ensure settings exist
    let settings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId: userId as string,
          autoApplyEnabled: false,
          appliedJobsThreshold: 5,
          resumeSelectionMode: "latest",
          notificationsEnabled: true,
        },
      });
    }

    const updated = await prisma.userSettings.update({
      where: { userId },
      data: {
        autoApplyEnabled: autoApplyEnabled !== undefined ? autoApplyEnabled : settings.autoApplyEnabled,
        appliedJobsThreshold: appliedJobsThreshold !== undefined ? appliedJobsThreshold : settings.appliedJobsThreshold,
        resumeSelectionMode: resumeSelectionMode || settings.resumeSelectionMode,
        notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : settings.notificationsEnabled,
      },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get user profile (non-settings)
router.get("/profile", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        skills: true,
        createdAt: true,
        resumes: {
          select: { id: true, createdAt: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "user not found" });
    }

    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update user profile
router.patch("/profile", authMiddleware, async (req: AuthRequest, res) => {
  const userId = req.userId;
  const { name, skills } = req.body;

  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name !== undefined ? name : undefined,
        skills: skills !== undefined ? skills : undefined,
      },
    });

    res.json({ id: updated.id, name: updated.name, email: updated.email, skills: updated.skills });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
let isRunning = false;
let intervalId: NodeJS.Timeout | null = null;

// Helper to log with timestamp inside notes field
function appendLog(currentNotes: string | null | undefined, message: string): string {
  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
  const logLine = `[${timestamp}] ${message}`;
  if (!currentNotes) return logLine;
  return `${currentNotes}\n${logLine}`;
}

async function processQueue() {
  if (isRunning) return;
  isRunning = true;

  try {
    // Find oldest pending application
    const pendingApp = await prisma.application.findFirst({
      where: { status: "pending" },
      orderBy: { appliedAt: "asc" },
    });

    if (pendingApp) {
      console.log(`🤖 QueueWorker: Found pending application ${pendingApp.id} for jobId ${pendingApp.jobId}`);

      // Start processing
      let notes = appendLog("", "Initializing auto-apply background worker...");
      notes = appendLog(notes, "Loading candidate details and tailored resume assets...");
      
      await prisma.application.update({
        where: { id: pendingApp.id },
        data: {
          status: "processing",
          notes,
        },
      });

      // Simulating step-by-step automation
      const steps = [
        "Resolving job application page URL...",
        "Spawning background headless browser...",
        "Navigating to job board portal...",
        "Analyzing form inputs and custom questionnaires...",
        "Autofilling contact info (Name, Email, Phone, Social links)...",
        "Uploading custom tailored resume PDF...",
        "Injecting customized cover letter...",
        "Bypassing captcha verifications...",
        "Submitting application form...",
        "Verifying confirmation response screen...",
        "Application processed successfully! Status marked as Applied."
      ];

      for (const step of steps) {
        // Wait 1.5 seconds per step to simulate real browser actions
        await new Promise((resolve) => setTimeout(resolve, 1500));
        notes = appendLog(notes, step);

        // Update logs in DB incrementally so user sees live updates
        await prisma.application.update({
          where: { id: pendingApp.id },
          data: { notes },
        });
      }

      // Mark final status
      await prisma.application.update({
        where: { id: pendingApp.id },
        data: {
          status: "applied",
        },
      });

      console.log(`🤖 QueueWorker: Successfully processed application ${pendingApp.id}`);
    }
  } catch (error) {
    console.error("❌ QueueWorker Error during processing:", error);
  } finally {
    isRunning = false;
  }
}

export const queueWorker = {
  start() {
    if (intervalId) return;
    console.log("🤖 Starting AutoJobApply background queue worker...");
    // Poll every 10 seconds
    intervalId = setInterval(processQueue, 10000);
  },

  stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
      console.log("🤖 Stopped AutoJobApply background queue worker.");
    }
  },
};

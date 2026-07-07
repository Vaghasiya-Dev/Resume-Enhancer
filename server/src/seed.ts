import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function seed() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const email = "demo@example.com";
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    console.log("✓ Demo user already exists");
  } else {
    const hashedPassword = await bcrypt.hash("password123", 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: "Demo User",
        skills: "React, TypeScript, Node.js, Python",
      },
    });
    console.log(`✓ Created demo user: ${user.email}`);

    // Create sample resumes
    const resume1 = await prisma.resume.create({
      data: {
        userId: user.id,
        originalUrl: "/storage/uploads/demo-resume-1.pdf",
        parsedMetadata: JSON.stringify({
          name: "Demo User",
          email: "demo@example.com",
          phone: "+1-555-0000",
          skills: ["React", "TypeScript", "Node.js"],
          experience: "5+ years",
        }),
      },
    });

    const resume2 = await prisma.resume.create({
      data: {
        userId: user.id,
        originalUrl: "/storage/uploads/demo-resume-2.pdf",
        parsedMetadata: JSON.stringify({
          name: "Demo User",
          email: "demo@example.com",
          phone: "+1-555-0000",
          skills: ["Python", "Data Science", "Machine Learning"],
          experience: "3+ years",
        }),
      },
    });

    console.log("✓ Created sample resumes");

    // Create sample jobs
    const jobs = [
      {
        title: "Senior Frontend Engineer",
        company: "TechCorp",
        jdText:
          "Looking for a senior frontend engineer with 5+ years of React experience. Must know TypeScript and have experience with performance optimization.",
        source: "LinkedIn",
        applyLink: "https://linkedin.com/jobs/001",
      },
      {
        title: "Full Stack Developer",
        company: "StartupXYZ",
        jdText:
          "Join our fast-growing startup! We're looking for a full stack developer comfortable with Node.js, React, and PostgreSQL. Remote friendly.",
        source: "AngelList",
        applyLink: "https://angellist.com/jobs/002",
      },
      {
        title: "Backend Engineer",
        company: "CloudServices Inc",
        jdText:
          "Build scalable backend systems. Experience with microservices, Docker, Kubernetes, and AWS required. Go or Java preferred.",
        source: "Indeed",
        applyLink: "https://indeed.com/jobs/003",
      },
    ];

    const createdJobs = [];
    for (const job of jobs) {
      const createdJob = await prisma.job.create({ data: job });
      createdJobs.push(createdJob);
    }

    console.log("✓ Created sample jobs");

    // Create sample applications
    await prisma.application.create({
      data: {
        userId: user.id,
        jobId: createdJobs[0].id,
        resumeId: resume1.id,
        status: "applied",
      },
    });

    await prisma.application.create({
      data: {
        userId: user.id,
        jobId: createdJobs[1].id,
        resumeId: resume1.id,
        status: "interview",
      },
    });

    await prisma.application.create({
      data: {
        userId: user.id,
        jobId: createdJobs[2].id,
        resumeId: resume2.id,
        status: "applied",
      },
    });

    console.log("✓ Created sample applications");

    // Create user settings
    await prisma.userSettings.create({
      data: {
        userId: user.id,
        autoApplyEnabled: false,
        appliedJobsThreshold: 5,
        resumeSelectionMode: "latest",
        notificationsEnabled: true,
      },
    });

    console.log("✓ Created user settings");
  }

  console.log("✅ Seeding complete!");
  await prisma.$disconnect();
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});

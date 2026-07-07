import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const router = Router();

// Create a job in DB
router.post("/", async (req, res) => {
  const { title, company, jdText, source, applyLink } = req.body;
  if (!title || !company || !jdText) {
    return res.status(400).json({ error: "title, company, and jdText are required" });
  }

  try {
    const job = await prisma.job.create({
      data: {
        title,
        company,
        jdText,
        source: source || "User Added",
        applyLink: applyLink || "",
      },
    });
    res.status(201).json(job);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get all jobs (with optional search/filter)
router.get("/", async (req, res) => {
  try {
    const { search, company, source, limit = 10, offset = 0 } = req.query;

    const where: any = {};

    if (search) {
      const searchStr = String(search);
      where.OR = [
        { title: { contains: searchStr } },
        { jdText: { contains: searchStr } },
      ];
    }
    if (company) {
      where.company = { contains: String(company) };
    }
    if (source) {
      where.source = String(source);
    }

    const jobs = await prisma.job.findMany({
      where,
      take: Number(limit),
      skip: Number(offset),
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.job.count({ where });

    res.json({
      jobs,
      total,
      limit: Number(limit),
      offset: Number(offset),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get single job
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const job = await prisma.job.findUnique({
      where: { id },
    });
    if (!job) return res.status(404).json({ error: "job not found" });
    res.json(job);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Search jobs (advanced search)
router.post("/search", async (req, res) => {
  try {
    const { keywords, companies, location } = req.body;

    const where: any = {};

    if (keywords && keywords.length > 0) {
      where.OR = keywords.map((k: string) => ({
        OR: [
          { title: { contains: k } },
          { jdText: { contains: k } },
        ],
      }));
    }

    if (companies && companies.length > 0) {
      where.company = { in: companies };
    }

    const results = await prisma.job.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      results,
      count: results.length,
      query: { keywords, companies, location },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

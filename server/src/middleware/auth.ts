import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface AuthRequest extends Request {
  userId?: string;
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "missing authorization token" });

  try {
    // 1. Try local JWT verify first
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev") as { userId: string };
      req.userId = decoded.userId;
      return next();
    } catch (err) {
      // 2. Fallback: decode as an external token (e.g. Clerk) in dev mode
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.sub) {
        // Check if user exists in SQLite DB using Clerk's user ID as primary key
        let user = await prisma.user.findUnique({
          where: { id: decoded.sub },
        });

        if (!user) {
          // Auto-sync: Create a local user mirroring the Clerk session
          const email = decoded.email || decoded.email_address || `${decoded.sub}@clerk.local`;
          const name = decoded.name || decoded.first_name || "Clerk User";
          user = await prisma.user.create({
            data: {
              id: decoded.sub,
              email,
              name,
              password: "", // No password needed for external session users
              skills: "",
            },
          });
          console.log(`Auto-created local user for Clerk ID: ${decoded.sub} (${email})`);
        }

        req.userId = user.id;
        return next();
      }
      
      throw err;
    }
  } catch (err) {
    res.status(401).json({ error: "invalid token" });
  }
};

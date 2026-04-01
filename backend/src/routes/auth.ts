import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import prisma from "../lib/prisma";
import { validate } from "../middleware/validate";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { successResponse, errorResponse } from "../utils/response";

const router = Router();

const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

function generateToken(userId: string): string {
  const secret = process.env.JWT_SECRET || "fallback-secret";
  return jwt.sign({ userId }, secret, { expiresIn: "7d" });
}

// POST /register
router.post(
  "/register",
  validate(registerSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password, name } = req.body;

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        res.status(409).json(errorResponse("Email already registered"));
        return;
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: { email, passwordHash, name },
      });

      const token = generateToken(user.id);

      res.status(201).json(
        successResponse({
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            activityLevel: user.activityLevel,
            createdAt: user.createdAt,
          },
        })
      );
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// POST /login
router.post(
  "/login",
  validate(loginSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        res.status(401).json(errorResponse("Invalid email or password"));
        return;
      }

      const passwordMatch = await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatch) {
        res.status(401).json(errorResponse("Invalid email or password"));
        return;
      }

      const token = generateToken(user.id);

      res.json(
        successResponse({
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            age: user.age,
            sex: user.sex,
            weightKg: user.weightKg,
            heightCm: user.heightCm,
            activityLevel: user.activityLevel,
            primaryGoal: user.primaryGoal,
            createdAt: user.createdAt,
          },
        })
      );
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /me
router.get(
  "/me",
  authMiddleware,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: {
          id: true,
          email: true,
          name: true,
          age: true,
          sex: true,
          weightKg: true,
          heightCm: true,
          activityLevel: true,
          primaryGoal: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        res.status(404).json(errorResponse("User not found"));
        return;
      }

      res.json(successResponse(user));
    } catch (error) {
      console.error("Get me error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;

import { Router, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { successResponse, errorResponse } from "../utils/response";

const router = Router();

router.use(authMiddleware);

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  age: z.number().int().min(1).max(150).optional(),
  sex: z.enum(["male", "female"]).optional(),
  weightKg: z.number().positive().optional(),
  heightCm: z.number().positive().optional(),
  activityLevel: z
    .enum(["SEDENTARY", "LIGHTLY_ACTIVE", "MODERATELY_ACTIVE", "VERY_ACTIVE"])
    .optional(),
  primaryGoal: z.string().optional(),
});

// GET /
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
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
    console.error("Get profile error:", error);
    res.status(500).json(errorResponse("Internal server error"));
  }
});

// PATCH /
router.patch(
  "/",
  validate(updateProfileSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const user = await prisma.user.update({
        where: { id: req.userId },
        data: req.body,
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

      res.json(successResponse(user));
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;

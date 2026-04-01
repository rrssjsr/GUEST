import { Router, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { successResponse, errorResponse } from "../utils/response";

const router = Router();

router.use(authMiddleware);

const createGoalSchema = z.object({
  pillar: z.enum(["SLEEP", "NUTRITION", "HYDRATION", "EXERCISE"]),
  metricKey: z.string().min(1),
  targetValue: z.number().positive(),
  frequency: z.enum(["DAILY", "WEEKLY"]),
  deadline: z
    .string()
    .transform((s) => new Date(s))
    .optional(),
});

const updateGoalSchema = z.object({
  targetValue: z.number().positive().optional(),
  frequency: z.enum(["DAILY", "WEEKLY"]).optional(),
  deadline: z
    .string()
    .transform((s) => new Date(s))
    .optional()
    .nullable(),
  isActive: z.boolean().optional(),
});

// POST /
router.post(
  "/",
  validate(createGoalSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const goal = await prisma.goal.create({
        data: {
          userId: req.userId!,
          ...req.body,
        },
      });

      res.status(201).json(successResponse(goal));
    } catch (error) {
      console.error("Create goal error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const goals = await prisma.goal.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });

    res.json(successResponse(goals));
  } catch (error) {
    console.error("Get goals error:", error);
    res.status(500).json(errorResponse("Internal server error"));
  }
});

// PATCH /:id
router.patch(
  "/:id",
  validate(updateGoalSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const goal = await prisma.goal.findUnique({
        where: { id: req.params.id },
      });

      if (!goal || goal.userId !== req.userId) {
        res.status(404).json(errorResponse("Goal not found"));
        return;
      }

      const updated = await prisma.goal.update({
        where: { id: req.params.id },
        data: req.body,
      });

      res.json(successResponse(updated));
    } catch (error) {
      console.error("Update goal error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// DELETE /:id
router.delete(
  "/:id",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const goal = await prisma.goal.findUnique({
        where: { id: req.params.id },
      });

      if (!goal || goal.userId !== req.userId) {
        res.status(404).json(errorResponse("Goal not found"));
        return;
      }

      await prisma.goal.delete({ where: { id: req.params.id } });

      res.json(successResponse({ deleted: true }));
    } catch (error) {
      console.error("Delete goal error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;

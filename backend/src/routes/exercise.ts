import { Router, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { successResponse, errorResponse } from "../utils/response";
import { updateStreak } from "../services/streakService";

const router = Router();

router.use(authMiddleware);

const createExerciseSchema = z.object({
  date: z.string().transform((s) => new Date(s)),
  activityType: z.enum([
    "STRENGTH",
    "CARDIO",
    "HIIT",
    "YOGA",
    "WALKING",
    "SPORT",
    "OTHER",
  ]),
  durationMinutes: z.number().int().positive(),
  rpe: z.number().int().min(1).max(10).optional(),
  caloriesBurned: z.number().nonnegative().optional(),
  distanceKm: z.number().nonnegative().optional(),
  notes: z.string().optional(),
  setsData: z.any().optional(),
});

// POST /
router.post(
  "/",
  validate(createExerciseSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const log = await prisma.exerciseLog.create({
        data: {
          userId: req.userId!,
          ...req.body,
        },
      });

      await updateStreak(req.userId!, "EXERCISE");

      res.status(201).json(successResponse(log));
    } catch (error) {
      console.error("Create exercise log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query;

    const where: any = { userId: req.userId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    const logs = await prisma.exerciseLog.findMany({
      where,
      orderBy: { date: "desc" },
    });

    res.json(successResponse(logs));
  } catch (error) {
    console.error("Get exercise logs error:", error);
    res.status(500).json(errorResponse("Internal server error"));
  }
});

// GET /stats
router.get(
  "/stats",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const now = new Date();
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const fourWeeksAgo = new Date(now);
      fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

      // This week's logs
      const weeklyLogs = await prisma.exerciseLog.findMany({
        where: {
          userId: req.userId,
          date: { gte: sevenDaysAgo },
        },
        orderBy: { date: "asc" },
      });

      const weeklyActiveMinutes = weeklyLogs.reduce(
        (s, l) => s + l.durationMinutes,
        0
      );

      const uniqueDaysThisWeek = new Set(
        weeklyLogs.map((l) => new Date(l.date).toISOString().split("T")[0])
      );

      // Last 4 weeks for volume trend
      const monthlyLogs = await prisma.exerciseLog.findMany({
        where: {
          userId: req.userId,
          date: { gte: fourWeeksAgo },
        },
        orderBy: { date: "asc" },
      });

      // Group by week
      const volumeTrend: Array<{
        weekStart: string;
        totalMinutes: number;
        sessions: number;
      }> = [];

      for (let w = 0; w < 4; w++) {
        const weekStart = new Date(fourWeeksAgo);
        weekStart.setDate(weekStart.getDate() + w * 7);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);

        const weekLogs = monthlyLogs.filter((l) => {
          const d = new Date(l.date);
          return d >= weekStart && d < weekEnd;
        });

        volumeTrend.push({
          weekStart: weekStart.toISOString().split("T")[0],
          totalMinutes: weekLogs.reduce((s, l) => s + l.durationMinutes, 0),
          sessions: weekLogs.length,
        });
      }

      res.json(
        successResponse({
          weeklyActiveMinutes,
          frequencyPerWeek: uniqueDaysThisWeek.size,
          sessionsThisWeek: weeklyLogs.length,
          volumeTrend,
        })
      );
    } catch (error) {
      console.error("Get exercise stats error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// DELETE /:id
router.delete(
  "/:id",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const log = await prisma.exerciseLog.findUnique({
        where: { id: req.params.id },
      });

      if (!log || log.userId !== req.userId) {
        res.status(404).json(errorResponse("Exercise log not found"));
        return;
      }

      await prisma.exerciseLog.delete({ where: { id: req.params.id } });

      res.json(successResponse({ deleted: true }));
    } catch (error) {
      console.error("Delete exercise log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;

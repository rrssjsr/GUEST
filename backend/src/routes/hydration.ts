import { Router, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { successResponse, errorResponse } from "../utils/response";
import { updateStreak } from "../services/streakService";
import { calculateHydrationGoal } from "../utils/hydration";

const router = Router();

router.use(authMiddleware);

const createHydrationSchema = z.object({
  date: z.string().transform((s) => new Date(s)),
  amountMl: z.number().positive(),
  fluidType: z.enum(["WATER", "TEA", "COFFEE", "JUICE", "OTHER"]).default("WATER"),
});

// POST /
router.post(
  "/",
  validate(createHydrationSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const log = await prisma.hydrationLog.create({
        data: {
          userId: req.userId!,
          ...req.body,
        },
      });

      await updateStreak(req.userId!, "HYDRATION");

      res.status(201).json(successResponse(log));
    } catch (error) {
      console.error("Create hydration log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /today
router.get(
  "/today",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });

      if (!user) {
        res.status(404).json(errorResponse("User not found"));
        return;
      }

      // Check if user exercised today
      const exerciseToday = await prisma.exerciseLog.findFirst({
        where: {
          userId: req.userId,
          date: { gte: today, lt: tomorrow },
        },
      });

      const goal = calculateHydrationGoal(
        user.weightKg || 70,
        user.activityLevel,
        !!exerciseToday
      );

      const logs = await prisma.hydrationLog.findMany({
        where: {
          userId: req.userId,
          date: { gte: today, lt: tomorrow },
        },
        orderBy: { timestamp: "asc" },
      });

      const totalMl = logs.reduce((s, l) => s + l.amountMl, 0);
      const percentOfGoal = Math.round((totalMl / goal) * 100);

      res.json(
        successResponse({
          totalMl,
          goalMl: goal,
          percentOfGoal,
          logs,
        })
      );
    } catch (error) {
      console.error("Get today hydration error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /stats
router.get(
  "/stats",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { startDate, endDate } = req.query;

      const now = new Date();
      const start = startDate
        ? new Date(startDate as string)
        : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
      const end = endDate ? new Date(endDate as string) : now;

      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });

      if (!user) {
        res.status(404).json(errorResponse("User not found"));
        return;
      }

      const goal = calculateHydrationGoal(
        user.weightKg || 70,
        user.activityLevel,
        false
      );

      const logs = await prisma.hydrationLog.findMany({
        where: {
          userId: req.userId,
          date: { gte: start, lte: end },
        },
        orderBy: { date: "asc" },
      });

      // Group by date
      const byDate = new Map<string, number>();
      for (const log of logs) {
        const key = new Date(log.date).toISOString().split("T")[0];
        byDate.set(key, (byDate.get(key) || 0) + log.amountMl);
      }

      const dailyBreakdown: Array<{
        date: string;
        totalMl: number;
        percentOfGoal: number;
      }> = [];

      let totalMl = 0;
      let daysMetGoal = 0;

      for (const [dateKey, dayTotal] of byDate) {
        const pct = Math.round((dayTotal / goal) * 100);
        dailyBreakdown.push({
          date: dateKey,
          totalMl: Math.round(dayTotal),
          percentOfGoal: pct,
        });
        totalMl += dayTotal;
        if (pct >= 100) daysMetGoal++;
      }

      const days = byDate.size;

      res.json(
        successResponse({
          avgDailyMl: days > 0 ? Math.round(totalMl / days) : 0,
          goalMl: goal,
          avgPercentOfGoal:
            days > 0 ? Math.round((totalMl / days / goal) * 100) : 0,
          daysMetGoal,
          totalDays: days,
          dailyBreakdown,
        })
      );
    } catch (error) {
      console.error("Get hydration stats error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;

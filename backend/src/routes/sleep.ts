import { Router, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { successResponse, errorResponse } from "../utils/response";
import { updateStreak } from "../services/streakService";
import {
  calculateSleepDebt,
  calculateConsistencyScore,
  bedtimeToMinutes,
} from "../utils/sleep";

const router = Router();

router.use(authMiddleware);

const createSleepSchema = z.object({
  date: z.string().transform((s) => new Date(s)),
  bedtime: z.string().transform((s) => new Date(s)),
  wakeTime: z.string().transform((s) => new Date(s)),
  qualityScore: z.number().int().min(1).max(10),
  interruptions: z.number().int().min(0).default(0),
  morningEnergyScore: z.number().int().min(1).max(10),
  preScreenUse: z.boolean().default(false),
  caffeineAfter2pm: z.boolean().default(false),
  alcoholConsumed: z.boolean().default(false),
  notes: z.string().optional(),
});

const updateSleepSchema = z.object({
  qualityScore: z.number().int().min(1).max(10).optional(),
  interruptions: z.number().int().min(0).optional(),
  morningEnergyScore: z.number().int().min(1).max(10).optional(),
  preScreenUse: z.boolean().optional(),
  caffeineAfter2pm: z.boolean().optional(),
  alcoholConsumed: z.boolean().optional(),
  notes: z.string().optional(),
});

// POST /
router.post(
  "/",
  validate(createSleepSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { date, bedtime, wakeTime, ...rest } = req.body;

      const durationMinutes = Math.round(
        (wakeTime.getTime() - bedtime.getTime()) / (1000 * 60)
      );

      if (durationMinutes <= 0) {
        res
          .status(400)
          .json(errorResponse("Wake time must be after bedtime"));
        return;
      }

      const sleepLog = await prisma.sleepLog.create({
        data: {
          userId: req.userId!,
          date,
          bedtime,
          wakeTime,
          durationMinutes,
          ...rest,
        },
      });

      await updateStreak(req.userId!, "SLEEP");

      res.status(201).json(successResponse(sleepLog));
    } catch (error) {
      console.error("Create sleep log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// GET /
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate, page = "1", limit = "20" } = req.query;

    const where: any = { userId: req.userId };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const [logs, total] = await Promise.all([
      prisma.sleepLog.findMany({
        where,
        orderBy: { date: "desc" },
        skip,
        take: limitNum,
      }),
      prisma.sleepLog.count({ where }),
    ]);

    res.json(
      successResponse({
        logs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      })
    );
  } catch (error) {
    console.error("Get sleep logs error:", error);
    res.status(500).json(errorResponse("Internal server error"));
  }
});

// GET /stats
router.get(
  "/stats",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const logs = await prisma.sleepLog.findMany({
        where: {
          userId: req.userId,
          date: { gte: thirtyDaysAgo },
        },
        orderBy: { date: "asc" },
      });

      if (logs.length === 0) {
        res.json(
          successResponse({
            avgDuration: 0,
            avgQuality: 0,
            consistencyScore: 0,
            weeklyDebt: 0,
            trend: [],
          })
        );
        return;
      }

      const avgDuration =
        logs.reduce((s, l) => s + l.durationMinutes, 0) / logs.length;
      const avgQuality =
        logs.reduce((s, l) => s + l.qualityScore, 0) / logs.length;

      const bedtimes = logs.map((l) =>
        bedtimeToMinutes(new Date(l.bedtime))
      );
      const consistencyScore = calculateConsistencyScore(bedtimes);

      const weeklyLogs = logs.filter(
        (l) => new Date(l.date) >= sevenDaysAgo
      );
      const weeklyMinutes = weeklyLogs.reduce(
        (s, l) => s + l.durationMinutes,
        0
      );
      const weeklyDebt = calculateSleepDebt(weeklyMinutes);

      const trend = logs.map((l) => ({
        date: l.date,
        durationMinutes: l.durationMinutes,
        qualityScore: l.qualityScore,
        morningEnergyScore: l.morningEnergyScore,
      }));

      res.json(
        successResponse({
          avgDuration: Math.round(avgDuration),
          avgQuality: Math.round(avgQuality * 10) / 10,
          consistencyScore,
          weeklyDebt,
          trend,
        })
      );
    } catch (error) {
      console.error("Get sleep stats error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// PATCH /:id
router.patch(
  "/:id",
  validate(updateSleepSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const log = await prisma.sleepLog.findUnique({
        where: { id: req.params.id },
      });

      if (!log || log.userId !== req.userId) {
        res.status(404).json(errorResponse("Sleep log not found"));
        return;
      }

      const updated = await prisma.sleepLog.update({
        where: { id: req.params.id },
        data: req.body,
      });

      res.json(successResponse(updated));
    } catch (error) {
      console.error("Update sleep log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

// DELETE /:id
router.delete(
  "/:id",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const log = await prisma.sleepLog.findUnique({
        where: { id: req.params.id },
      });

      if (!log || log.userId !== req.userId) {
        res.status(404).json(errorResponse("Sleep log not found"));
        return;
      }

      await prisma.sleepLog.delete({ where: { id: req.params.id } });

      res.json(successResponse({ deleted: true }));
    } catch (error) {
      console.error("Delete sleep log error:", error);
      res.status(500).json(errorResponse("Internal server error"));
    }
  }
);

export default router;

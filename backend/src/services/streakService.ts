import { Pillar } from "@prisma/client";
import prisma from "../lib/prisma";

/**
 * Update the habit streak for a user and pillar.
 * If lastLogDate was yesterday, increment currentStreak.
 * Otherwise, reset to 1.
 * Update longestStreak if currentStreak exceeds it.
 */
export async function updateStreak(
  userId: string,
  pillar: Pillar
): Promise<void> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const existing = await prisma.habitStreak.findUnique({
    where: { userId_pillar: { userId, pillar } },
  });

  if (existing) {
    let newStreak: number;

    if (existing.lastLogDate) {
      const lastLog = new Date(existing.lastLogDate);
      lastLog.setHours(0, 0, 0, 0);

      const todayTime = today.getTime();
      const lastLogTime = lastLog.getTime();

      if (lastLogTime === todayTime) {
        // Already logged today, no change
        return;
      } else if (lastLogTime === yesterday.getTime()) {
        // Consecutive day
        newStreak = existing.currentStreak + 1;
      } else {
        // Gap in logging
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const longestStreak = Math.max(existing.longestStreak, newStreak);

    await prisma.habitStreak.update({
      where: { userId_pillar: { userId, pillar } },
      data: {
        currentStreak: newStreak,
        longestStreak,
        lastLogDate: today,
      },
    });
  } else {
    await prisma.habitStreak.create({
      data: {
        userId,
        pillar,
        currentStreak: 1,
        longestStreak: 1,
        lastLogDate: today,
      },
    });
  }
}

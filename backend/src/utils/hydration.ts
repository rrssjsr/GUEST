import { ActivityLevel } from "@prisma/client";

export function calculateHydrationGoal(
  weightKg: number,
  activityLevel: ActivityLevel,
  exercisedToday: boolean = false
): number {
  let goal = weightKg * 35;
  goal = Math.min(goal, 3500);

  if (activityLevel === "VERY_ACTIVE" || exercisedToday) {
    goal += 500;
  }

  return goal;
}

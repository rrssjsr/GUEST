/**
 * Calculate sleep debt over the last 7 days.
 * Target: 7 hours per night = 420 minutes per night = 2940 minutes per week.
 */
export function calculateSleepDebt(totalMinutesLast7Days: number): number {
  const weeklyTarget = 7 * 420; // 2940 minutes
  return Math.max(0, weeklyTarget - totalMinutesLast7Days);
}

/**
 * Calculate sleep consistency score based on bedtime variation.
 * Score = 100 - (stdDev of bedtime in minutes * 2), clamped 0-100.
 * @param bedtimeMinutes Array of bedtime values as minutes from midnight
 */
export function calculateConsistencyScore(bedtimeMinutes: number[]): number {
  if (bedtimeMinutes.length === 0) return 0;
  if (bedtimeMinutes.length === 1) return 100;

  const mean =
    bedtimeMinutes.reduce((sum, v) => sum + v, 0) / bedtimeMinutes.length;
  const variance =
    bedtimeMinutes.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) /
    bedtimeMinutes.length;
  const stdDev = Math.sqrt(variance);

  const score = 100 - stdDev * 2;
  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Convert a Date bedtime to minutes from midnight.
 * Times after midnight but before noon are treated as next-day (add 1440).
 */
export function bedtimeToMinutes(bedtime: Date): number {
  const hours = bedtime.getHours();
  const minutes = bedtime.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  // If bedtime is between midnight and noon, treat as "late night" (add 24h)
  if (hours < 12) {
    return totalMinutes + 1440;
  }
  return totalMinutes;
}

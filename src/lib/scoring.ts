/**
 * Scoring rules for the pool. Kept dependency-free so the same logic can run
 * in the browser (preview points) and in the serverless cron (authoritative).
 *
 * - Correct outcome (home win / away win / draw): +POINTS_CORRECT_RESULT
 * - Exact score on top of correct outcome: +POINTS_EXACT_BONUS
 * - Wrong outcome: 0
 */
export const POINTS_CORRECT_RESULT = 3
export const POINTS_EXACT_BONUS = 2
export const POINTS_EXACT_TOTAL = POINTS_CORRECT_RESULT + POINTS_EXACT_BONUS

type Outcome = "home" | "away" | "draw"

function outcome(home: number, away: number): Outcome {
  if (home > away) return "home"
  if (home < away) return "away"
  return "draw"
}

/**
 * Computes points for a single prediction given the final score.
 * Returns 0 for a wrong outcome, 3 for the right outcome, 5 for an exact score.
 */
export function computePoints(
  predictedHome: number,
  predictedAway: number,
  actualHome: number,
  actualAway: number
): number {
  const exact = predictedHome === actualHome && predictedAway === actualAway
  if (exact) return POINTS_EXACT_TOTAL

  const correctResult =
    outcome(predictedHome, predictedAway) === outcome(actualHome, actualAway)
  return correctResult ? POINTS_CORRECT_RESULT : 0
}

/** Human-readable label for a points value (for badges/tooltips). */
export function pointsLabel(points: number): string {
  if (points >= POINTS_EXACT_TOTAL) return "Exact score!"
  if (points >= POINTS_CORRECT_RESULT) return "Correct result"
  return "No points"
}

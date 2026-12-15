export type Currency = 'EUR' | 'USD' | 'GBP';

export interface WishInput {
  id: string;
  title: string;
  priceEur: number;
  urgency: number; // 1 to 5
  isPurchased?: boolean;
}

export interface RankedWish extends WishInput {
  hoursRequired: number;
  canAffordNow: boolean;
  priorityScore: number;
}

/**
 * Calculates how many hours of work are needed for a given price in EUR.
 * Returns 0 if hourlyRate is 0 or negative to avoid division by zero.
 */
export function calculateWorkHours(priceEur: number, hourlyRate: number): number {
  if (priceEur <= 0 || hourlyRate <= 0) {
    return 0;
  }
  const rawHours = priceEur / hourlyRate;
  return Math.round(rawHours * 100) / 100;
}

/**
 * Computes a priority score combining urgency (1-5), required work hours,
 * and whether the item fits into the current available balance.
 */
export function calculatePriorityScore(
  priceEur: number,
  urgency: number,
  hoursRequired: number,
  availableBalance: number
): number {
  const clampedUrgency = Math.min(5, Math.max(1, urgency));
  const affordabilityBonus = priceEur <= availableBalance ? 25 : 0;
  const urgencyPoints = clampedUrgency * 20;
  const effortPenalty = Math.min(30, hoursRequired * 0.5);

  const score = urgencyPoints + affordabilityBonus - effortPenalty;
  return Math.round(score * 100) / 100;
}

/**
 * Enriches wishes with work hours and priority scores, then sorts highest priority first.
 */
export function rankWishes(
  wishes: WishInput[],
  hourlyRate: number,
  availableBalance: number
): RankedWish[] {
  return wishes
    .map((wish) => {
      const hoursRequired = calculateWorkHours(wish.priceEur, hourlyRate);
      const canAffordNow = wish.priceEur <= availableBalance;
      const priorityScore = calculatePriorityScore(
        wish.priceEur,
        wish.urgency,
        hoursRequired,
        availableBalance
      );

      return {
        ...wish,
        hoursRequired,
        canAffordNow,
        priorityScore,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

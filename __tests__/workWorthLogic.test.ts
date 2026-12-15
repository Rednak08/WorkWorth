import {
  calculatePriorityScore,
  calculateWorkHours,
  rankWishes,
  WishInput,
} from '../src/utils/workWorthLogic';

describe('WorkWorth core logic', () => {
  test('calculates required work hours rounded to 2 decimal places', () => {
    expect(calculateWorkHours(100, 8.5)).toBe(11.76);
    expect(calculateWorkHours(240, 12)).toBe(20);
  });

  test('returns 0 hours when price or hourly rate is zero or negative', () => {
    expect(calculateWorkHours(100, 0)).toBe(0);
    expect(calculateWorkHours(100, -5)).toBe(0);
    expect(calculateWorkHours(0, 10)).toBe(0);
  });

  test('gives affordability bonus when price fits available balance', () => {
    const affordableScore = calculatePriorityScore(50, 3, 5, 100);
    const priceyScore = calculatePriorityScore(200, 3, 20, 100);
    expect(affordableScore).toBeGreaterThan(priceyScore);
  });

  test('ranks wishes from highest to lowest priority score', () => {
    const wishes: WishInput[] = [
      { id: '1', title: 'Monitor', priceEur: 300, urgency: 2 },
      { id: '2', title: 'Headphones', priceEur: 80, urgency: 5 },
      { id: '3', title: 'Backpack', priceEur: 45, urgency: 4 },
    ];

    const ranked = rankWishes(wishes, 10, 120);
    expect(ranked[0].title).toBe('Headphones');
    expect(ranked[0].hoursRequired).toBe(8);
    expect(ranked[0].canAffordNow).toBe(true);
    expect(ranked.length).toBe(3);
  });
});

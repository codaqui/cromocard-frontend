import type { DayPoint, SalesSummary } from './seller-metrics.types';

const day = (date: string, revenue: string, units: number): DayPoint => ({ date, revenue, units });

const CA1_DAILY = [
  day('2026-11-28', '100.00', 1),
  day('2026-11-29', '300.00', 1),
  day('2026-11-30', '200.00', 1),
];

export function salesSummaryOf(overrides: Partial<SalesSummary> = {}): SalesSummary {
  return {
    range: { from: '2026-11-01T03:00:00.000Z', to: '2026-11-30T15:00:00.000Z' },
    sales: { revenue: '600.00', count: 3, units: 3, variationPercent: 20 },
    payouts: { released: '300.00', pending: '200.00' },
    daily: CA1_DAILY,
    highlights: { bestDay: day('2026-11-29', '300.00', 1), today: { revenue: '200.00', units: 1 } },
    hasSalesEver: true,
    ...overrides,
  };
}

export const EMPTY_SUMMARY = salesSummaryOf({
  sales: { revenue: '0.00', count: 0, units: 0, variationPercent: null },
  payouts: { released: '0.00', pending: '0.00' },
  daily: [day('2026-11-29', '0.00', 0), day('2026-11-30', '0.00', 0)],
  highlights: { bestDay: null, today: { revenue: '0.00', units: 0 } },
  hasSalesEver: false,
});

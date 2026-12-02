export type SellerPeriod = 'today' | '7d' | 'month' | '1y';
export type TopCardsSort = 'revenue' | 'units';

export interface SellerPeriodQuery {
  period?: SellerPeriod;
  from?: string;
  to?: string;
}

export interface TopCardsParams extends SellerPeriodQuery {
  sort: TopCardsSort;
}

export interface TopCard {
  position: number;
  unitsSold: number;
  averagePrice: string;
  revenue: string;
  card: {
    id: string;
    name: string;
    number: string | null;
    frontImageUrl: string | null;
    album: { title: string } | null;
  };
  condition: { name: string } | null;
}

export interface TopCardsMeta {
  limit: number;
  sort: TopCardsSort;
  hasSalesEver: boolean;
}

export interface DayPoint {
  date: string;
  revenue: string;
  units: number;
}

export interface SalesSummary {
  range: { from: string; to: string };
  sales: { revenue: string; count: number; units: number; variationPercent: number | null };
  payouts: { released: string; pending: string };
  daily: DayPoint[];
  highlights: { bestDay: DayPoint | null; today: { revenue: string; units: number } };
  hasSalesEver: boolean;
}

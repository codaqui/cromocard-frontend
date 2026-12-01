export type SellerPeriod = 'today' | '7d' | 'month' | '1y';
export type TopCardsSort = 'revenue' | 'units';

export interface TopCardsParams {
  period: SellerPeriod;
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

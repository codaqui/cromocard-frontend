import { api } from '@/lib/http';

import type {
  SalesSummary,
  SellerPeriodQuery,
  TopCard,
  TopCardsMeta,
  TopCardsParams,
} from './seller-metrics.types';

export const sellerMetricsApi = {
  salesSummary: (query: SellerPeriodQuery) => api.get<SalesSummary>('/me/sales-summary', query),
  topCards: (params: TopCardsParams) =>
    api.getWithMeta<TopCard[], TopCardsMeta>('/me/top-cards', params),
};

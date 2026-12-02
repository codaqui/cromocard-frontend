import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { sellerMetricsApi } from './seller-metrics.api';
import type { SellerPeriodQuery, TopCardsParams } from './seller-metrics.types';

export const sellerMetricsKeys = {
  all: ['seller-metrics'] as const,
  topCards: (params: TopCardsParams) => [...sellerMetricsKeys.all, 'top-cards', params] as const,
  salesSummary: (query: SellerPeriodQuery) =>
    [...sellerMetricsKeys.all, 'sales-summary', query] as const,
};

export function useTopCards(params: TopCardsParams) {
  return useQuery({
    queryKey: sellerMetricsKeys.topCards(params),
    queryFn: () => sellerMetricsApi.topCards(params),
    placeholderData: keepPreviousData,
  });
}

export function useSalesSummary(query: SellerPeriodQuery) {
  return useQuery({
    queryKey: sellerMetricsKeys.salesSummary(query),
    queryFn: () => sellerMetricsApi.salesSummary(query),
    placeholderData: keepPreviousData,
  });
}

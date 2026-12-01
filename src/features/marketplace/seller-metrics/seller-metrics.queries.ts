import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { sellerMetricsApi } from './seller-metrics.api';
import type { TopCardsParams } from './seller-metrics.types';

export const sellerMetricsKeys = {
  all: ['seller-metrics'] as const,
  topCards: (params: TopCardsParams) => [...sellerMetricsKeys.all, 'top-cards', params] as const,
};

export function useTopCards(params: TopCardsParams) {
  return useQuery({
    queryKey: sellerMetricsKeys.topCards(params),
    queryFn: () => sellerMetricsApi.topCards(params),
    placeholderData: keepPreviousData,
  });
}

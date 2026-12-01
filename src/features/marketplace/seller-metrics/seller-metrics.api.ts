import { api } from '@/lib/http';

import type { TopCard, TopCardsMeta, TopCardsParams } from './seller-metrics.types';

export const sellerMetricsApi = {
  topCards: (params: TopCardsParams) =>
    api.getWithMeta<TopCard[], TopCardsMeta>('/me/top-cards', params),
};

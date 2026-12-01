import { api } from '@/lib/http';

import type { MostWantedCard, RecentListing } from './home.types';

export const RECENT_LISTINGS_LIMIT = 8;

export const homeApi = {
  mostWanted: () => api.get<MostWantedCard[]>('/listings/most-wanted'),
  recentListings: async () => {
    const { data } = await api.getPage<RecentListing>('/listings', {
      sort: '-createdAt',
      pageSize: RECENT_LISTINGS_LIMIT,
    });
    return data;
  },
};

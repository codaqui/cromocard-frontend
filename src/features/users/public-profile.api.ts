import { api } from '@/lib/http';
import type { PublicListing } from '@/types/public-listing';

import type { PublicProfile } from './public-profile.types';

export const SELLER_LISTINGS_PAGE_SIZE = 12;

export const publicProfileApi = {
  get: (userId: string) => api.get<PublicProfile>(`/profiles/${userId}`),
  listings: (sellerId: string) =>
    api.getPage<PublicListing>('/listings', {
      sellerId,
      page: 1,
      pageSize: SELLER_LISTINGS_PAGE_SIZE,
    }),
};

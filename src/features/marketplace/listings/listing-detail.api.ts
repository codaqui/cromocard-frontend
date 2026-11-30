import { api } from '@/lib/http';

import type { ListingDetail } from './listing-detail.types';

export const listingDetailApi = {
  get: (id: string) => api.get<ListingDetail>(`/listings/${id}`),
};

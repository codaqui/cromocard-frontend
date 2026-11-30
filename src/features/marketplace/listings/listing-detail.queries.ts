import { useQuery } from '@tanstack/react-query';

import { listingDetailApi } from './listing-detail.api';
import { listingsKeys } from './listings.queries';

export const listingDetailKey = (id: string) => [...listingsKeys.all, 'detail', id] as const;

export function useListingDetail(id: string) {
  return useQuery({ queryKey: listingDetailKey(id), queryFn: () => listingDetailApi.get(id) });
}

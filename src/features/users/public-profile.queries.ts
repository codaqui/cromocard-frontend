import { useQuery } from '@tanstack/react-query';

import { publicProfileApi } from './public-profile.api';

export const publicProfileKeys = {
  all: ['public-profile'] as const,
  detail: (userId: string) => [...publicProfileKeys.all, 'detail', userId] as const,
  listings: (userId: string) => [...publicProfileKeys.all, 'listings', userId] as const,
};

export function usePublicProfile(userId: string) {
  return useQuery({
    queryKey: publicProfileKeys.detail(userId),
    queryFn: () => publicProfileApi.get(userId),
  });
}

export function useSellerListings(userId: string) {
  return useQuery({
    queryKey: publicProfileKeys.listings(userId),
    queryFn: () => publicProfileApi.listings(userId),
  });
}

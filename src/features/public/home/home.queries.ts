import { useQuery } from '@tanstack/react-query';

import { homeApi } from './home.api';

export const homeKeys = {
  all: ['home'] as const,
  mostWanted: () => [...homeKeys.all, 'most-wanted'] as const,
  recentListings: () => [...homeKeys.all, 'recent-listings'] as const,
};

export function useMostWanted() {
  return useQuery({ queryKey: homeKeys.mostWanted(), queryFn: homeApi.mostWanted });
}

export function useRecentListings() {
  return useQuery({ queryKey: homeKeys.recentListings(), queryFn: homeApi.recentListings });
}

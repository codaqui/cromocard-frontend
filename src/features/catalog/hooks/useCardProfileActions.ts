import { useAuth } from '@/hooks/useAuth';

import { scrollToListings } from './scrollToListings';

export function useCardProfileActions() {
  const { user } = useAuth();

  return {
    isGuest: !user,
    canCreateListing: user?.role === 'SELLER',
    onSeeListings: scrollToListings,
  };
}

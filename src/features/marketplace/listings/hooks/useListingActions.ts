import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useAuth } from '@/hooks/useAuth';
import { listingActionPathFor, paths } from '@/routes/paths';

import type { ListingDetail } from '../listing-detail.types';

type ActionPath = Parameters<typeof listingActionPathFor>[0];

export function useListingActions(listing: ListingDetail) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loginOpen, setLoginOpen] = useState(false);
  const goTo = (path: ActionPath) => () => {
    if (!user) return setLoginOpen(true);
    return void navigate(listingActionPathFor(path, listing.id));
  };

  return {
    isOwner: user?.id === listing.seller.id,
    loginOpen,
    closeLogin: () => setLoginOpen(false),
    onBuy: goTo(paths.checkout),
    onFavorite: goTo(paths.listingFavorite),
    onContact: goTo(paths.listingContact),
    onReport: goTo(paths.listingReport),
  };
}

export type ListingActions = ReturnType<typeof useListingActions>;

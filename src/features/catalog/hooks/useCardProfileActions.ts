import { useState } from 'react';

import { useAuth } from '@/hooks/useAuth';

import { scrollToListings } from './scrollToListings';

export const COMING_SOON_MESSAGE = 'Disponível em breve.';

export function useCardProfileActions() {
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const requireLogin = () => (user ? setNotice(COMING_SOON_MESSAGE) : setLoginOpen(true));

  return {
    isGuest: !user,
    canCreateListing: user?.role === 'SELLER',
    loginOpen,
    closeLogin: () => setLoginOpen(false),
    notice,
    dismissNotice: () => setNotice(null),
    onSeeListings: scrollToListings,
    onAddToCollection: requireLogin,
  };
}

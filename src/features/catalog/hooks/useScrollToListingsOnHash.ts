import { useEffect } from 'react';
import { useLocation } from 'react-router';

import { CARD_LISTINGS_SECTION_ID } from '@/routes/paths';

import { scrollToListings } from './scrollToListings';

export function useScrollToListingsOnHash() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash !== `#${CARD_LISTINGS_SECTION_ID}`) return;
    scrollToListings();
  }, [hash]);
}

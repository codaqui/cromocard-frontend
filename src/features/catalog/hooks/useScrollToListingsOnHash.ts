import { useEffect } from 'react';
import { useLocation } from 'react-router';

import { CARD_LISTINGS_SECTION_ID } from '@/features/marketplace';

export function useScrollToListingsOnHash() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash !== `#${CARD_LISTINGS_SECTION_ID}`) return;
    document.getElementById(CARD_LISTINGS_SECTION_ID)?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);
}

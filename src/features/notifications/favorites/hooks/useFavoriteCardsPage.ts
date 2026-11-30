import { useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';

import { favoritesTexts as t } from '../favorites.labels';
import { useFavoriteCards, useRemoveFavoriteCard } from '../favorites.queries';
import type { FavoriteCard } from '../favorites.types';
import type { FavoriteNotice } from './useFavoriteToggle';

const SEARCH_DELAY_MS = 300;

export function useFavoriteCardsPage() {
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<FavoriteNotice | null>(null);
  const term = useDebounce(search.trim(), SEARCH_DELAY_MS);
  const list = useFavoriteCards(term);
  const removal = useRemoveFavoriteCard();

  const remove = ({ card }: FavoriteCard) =>
    removal.mutate(card.id, {
      onSuccess: () => setNotice({ message: t.removed, tone: 'success' }),
      onError: () => setNotice({ message: t.failed, tone: 'danger' }),
    });

  return {
    search,
    setSearch,
    isSearching: term !== '',
    list,
    remove,
    removingId: removal.isPending ? removal.variables : undefined,
    notice,
    dismissNotice: () => setNotice(null),
  };
}

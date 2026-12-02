import { useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';

import type { FavoriteChange } from '../favorites.types';
import { useFavoriteNotice } from './useFavoriteNotice';

const SEARCH_DELAY_MS = 300;

export function useFavoritesTab() {
  const [search, setSearch] = useState('');
  const term = useDebounce(search.trim(), SEARCH_DELAY_MS);
  const feedback = useFavoriteNotice();
  return { search, setSearch, term, isSearching: term !== '', ...feedback };
}

export type FavoritesTab = ReturnType<typeof useFavoritesTab>;

export const pendingId = (mutation: {
  isPending: boolean;
  variables: FavoriteChange | undefined;
}) => (mutation.isPending ? mutation.variables?.id : undefined);

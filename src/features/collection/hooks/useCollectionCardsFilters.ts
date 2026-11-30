import { useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';

import type { CollectionCardsTab } from '../collection.labels';
import { COLLECTION_CARDS_PAGE_SIZE, type CollectionCardsParams } from '../collection.types';

const SEARCH_DELAY_IN_MS = 400;

function paramsOf(tab: CollectionCardsTab, term: string): CollectionCardsParams {
  return {
    pageSize: COLLECTION_CARDS_PAGE_SIZE,
    status: tab === 'all' ? undefined : tab,
    q: term || undefined,
  };
}

export function useCollectionCardsFilters() {
  const [tab, setTab] = useState<CollectionCardsTab>('all');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string>();
  const [page, setPage] = useState(1);
  const term = useDebounce(search.trim(), SEARCH_DELAY_IN_MS);
  const withFirstPage =
    <T>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  return {
    tab,
    search,
    categoryId,
    params: { ...paramsOf(tab, term), categoryId, page },
    selectTab: withFirstPage(setTab),
    changeSearch: withFirstPage(setSearch),
    selectCategory: withFirstPage(setCategoryId),
    setPage,
  };
}

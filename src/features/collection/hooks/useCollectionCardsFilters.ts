import { useDeferredValue, useState } from 'react';

import type { CollectionCardsTab } from '../collection.labels';
import { COLLECTION_CARDS_PAGE_SIZE, type CollectionCardsParams } from '../collection.types';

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
  const term = useDeferredValue(search.trim());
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

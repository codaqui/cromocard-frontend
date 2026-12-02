import { useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';

import type {
  AlbumCardsFilter,
  CardElementKey,
  CardElements,
  CardStatusTab,
} from '../album-detail.types';

const SEARCH_DELAY_IN_MS = 400;
const NO_ELEMENTS: CardElements = {};

const appliedOf = (elements: CardElements): CardElements =>
  Object.fromEntries(
    (Object.entries(elements) as [CardElementKey, string | undefined][]).map(([key, value]) => [
      key,
      value?.trim() || undefined,
    ]),
  );

export function useAlbumCardsFilters() {
  const [tab, setTab] = useState<CardStatusTab>('ALL');
  const [categoryId, setCategoryId] = useState<string>();
  const [elements, setElements] = useState<CardElements>(NO_ELEMENTS);
  const applied = appliedOf(useDebounce(elements, SEARCH_DELAY_IN_MS));
  const filter: AlbumCardsFilter = { tab, categoryId, ...applied };
  return {
    tab,
    setTab,
    categoryId,
    setCategoryId,
    elements,
    filter,
    hasElements: Object.values(applied).some(Boolean),
    changeElement: (key: CardElementKey, value: string) =>
      setElements((current) => ({ ...current, [key]: value })),
    clear: () => {
      setElements(NO_ELEMENTS);
      setCategoryId(undefined);
    },
  };
}

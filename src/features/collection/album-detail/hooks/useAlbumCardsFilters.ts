import { useEffect, useRef, useState } from 'react';

import type {
  AlbumCardsFilter,
  CardElementKey,
  CardElements,
  CardStatusTab,
} from '../album-detail.types';

const SEARCH_DELAY_IN_MS = 400;
const NO_ELEMENTS: CardElements = {};

type TypedElements = Pick<CardElements, 'q' | 'number'>;

const appliedOf = (elements: CardElements): CardElements =>
  Object.fromEntries(
    (Object.entries(elements) as [CardElementKey, string | undefined][]).map(([key, value]) => [
      key,
      value?.trim() || undefined,
    ]),
  );

function useTypedElements({ q, number }: TypedElements) {
  const [typed, setTyped] = useState<TypedElements>(NO_ELEMENTS);
  useEffect(() => {
    const timeout = setTimeout(() => setTyped({ q, number }), SEARCH_DELAY_IN_MS);
    return () => clearTimeout(timeout);
  }, [q, number]);
  return { typed, reset: () => setTyped(NO_ELEMENTS) };
}

function useCardElements() {
  const [values, setValues] = useState<CardElements>(NO_ELEMENTS);
  const { typed, reset } = useTypedElements(values);
  const searchRef = useRef<HTMLInputElement>(null);
  const { rarityId, languageId } = values;
  return {
    values,
    applied: appliedOf({ ...typed, rarityId, languageId }),
    searchRef,
    change: (key: CardElementKey, value: string) =>
      setValues((current) => ({ ...current, [key]: value })),
    clear: () => {
      setValues(NO_ELEMENTS);
      reset();
      searchRef.current?.focus();
    },
  };
}

export function useAlbumCardsFilters() {
  const [tab, setTab] = useState<CardStatusTab>('ALL');
  const [categoryId, setCategoryId] = useState<string>();
  const elements = useCardElements();
  const filter: AlbumCardsFilter = { tab, categoryId, ...elements.applied };
  return {
    tab,
    setTab,
    categoryId,
    setCategoryId,
    elements: elements.values,
    searchRef: elements.searchRef,
    filter,
    hasElements: Object.values(elements.applied).some(Boolean),
    changeElement: elements.change,
    clear: () => {
      elements.clear();
      setCategoryId(undefined);
    },
  };
}

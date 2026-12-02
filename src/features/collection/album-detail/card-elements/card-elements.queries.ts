import { useQuery } from '@tanstack/react-query';

import { cardElementsApi } from './card-elements.api';
import type { CardElementOptions } from './card-elements.types';

const OPTIONS_STALE_TIME_IN_MS = 5 * 60 * 1000;

export const cardElementsKeys = {
  rarities: ['card-elements', 'rarities'] as const,
  languages: ['card-elements', 'languages'] as const,
};

export function useCardElementOptions(): CardElementOptions {
  const rarities = useQuery({
    queryKey: cardElementsKeys.rarities,
    queryFn: cardElementsApi.rarities,
    staleTime: OPTIONS_STALE_TIME_IN_MS,
  });
  const languages = useQuery({
    queryKey: cardElementsKeys.languages,
    queryFn: cardElementsApi.languages,
    staleTime: OPTIONS_STALE_TIME_IN_MS,
  });
  return { rarities: rarities.data ?? [], languages: languages.data ?? [] };
}

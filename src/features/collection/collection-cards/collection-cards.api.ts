import { api } from '@/lib/http';

import type { AddedCard, CollectionCard } from './collection-cards.types';

const BASE_URL = '/collections/me/cards';

export const collectionCardsApi = {
  add: (cardId: string) => api.post<AddedCard>(BASE_URL, { cardId }),
  holding: (cardId: string) => api.get<CollectionCard>(`${BASE_URL}/${cardId}`),
};

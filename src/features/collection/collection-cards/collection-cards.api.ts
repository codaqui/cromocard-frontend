import { api } from '@/lib/http';

import type { AddedCard, CardQuantityChange, CollectionCard } from './collection-cards.types';

const BASE_URL = '/collections/me/cards';

export const collectionCardsApi = {
  add: ({ cardId, quantity }: CardQuantityChange) =>
    api.post<AddedCard>(BASE_URL, { cardId, quantity }),
  updateQuantity: ({ cardId, quantity }: CardQuantityChange) =>
    api.patch<AddedCard>(`${BASE_URL}/${cardId}`, { quantity }),
  holding: (cardId: string) => api.get<CollectionCard>(`${BASE_URL}/${cardId}`),
};

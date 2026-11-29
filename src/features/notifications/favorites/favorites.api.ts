import { api } from '@/lib/http';

import type { FavoriteCard, FavoriteState, FavoritesSummary } from './favorites.types';

const cardUrl = (cardId: string) => `/favorites/cards/${cardId}`;

export const FAVORITES_PAGE_SIZE = 20;

export const favoritesApi = {
  cardStatus: (cardId: string) => api.get<FavoriteState>(cardUrl(cardId)),
  addCard: (cardId: string) => api.put<FavoriteState>(cardUrl(cardId), {}),
  removeCard: (cardId: string) => api.delete(cardUrl(cardId)),
  listCards: (q: string) =>
    api.getPage<FavoriteCard>('/favorites/cards', {
      q: q || undefined,
      pageSize: FAVORITES_PAGE_SIZE,
    }),
  summary: () => api.get<FavoritesSummary>('/favorites/summary'),
};

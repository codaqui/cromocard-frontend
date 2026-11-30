import { api } from '@/lib/http';

import type { FavoriteCard, FavoriteState, FavoritesSummary } from './favorites.types';

const BASE_URL = '/me/favorites';

const cardUrl = (cardId: string) => `${BASE_URL}/cards/${cardId}`;

export const FAVORITES_PAGE_SIZE = 20;

export const favoritesApi = {
  cardStatus: (cardId: string) => api.get<FavoriteState>(cardUrl(cardId)),
  addCard: (cardId: string) => api.put<FavoriteState>(cardUrl(cardId), {}),
  removeCard: (cardId: string) => api.delete(cardUrl(cardId)),
  listCards: (q: string, page: number) =>
    api.getPage<FavoriteCard>(`${BASE_URL}/cards`, {
      q: q || undefined,
      page,
      pageSize: FAVORITES_PAGE_SIZE,
    }),
  summary: () => api.get<FavoritesSummary>(`${BASE_URL}/summary`),
};

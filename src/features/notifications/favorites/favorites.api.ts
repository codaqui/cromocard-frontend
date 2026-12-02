import { api } from '@/lib/http';

import type {
  FavoriteItems,
  FavoriteState,
  FavoriteTarget,
  FavoritesSummary,
} from './favorites.types';

const BASE_URL = '/me/favorites';

const targetUrl = (target: FavoriteTarget, id: string) => `${BASE_URL}/${target}/${id}`;

export const FAVORITES_PAGE_SIZE = 20;

export const favoritesApi = {
  status: (target: FavoriteTarget, id: string) => api.get<FavoriteState>(targetUrl(target, id)),
  add: (target: FavoriteTarget, id: string) => api.put<FavoriteState>(targetUrl(target, id), {}),
  remove: (target: FavoriteTarget, id: string) => api.delete(targetUrl(target, id)),
  list: <T extends FavoriteTarget>(target: T, q: string, page: number) =>
    api.getPage<FavoriteItems[T]>(`${BASE_URL}/${target}`, {
      q: q || undefined,
      page,
      pageSize: FAVORITES_PAGE_SIZE,
    }),
  summary: () => api.get<FavoritesSummary>(`${BASE_URL}/summary`),
};

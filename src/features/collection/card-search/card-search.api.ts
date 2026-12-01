import { api } from '@/lib/http';

import type { CardSearchResult } from './card-search.types';

export const cardSearchApi = {
  search: (q: string, albumId?: string) =>
    api.get<CardSearchResult[]>('/cards/search', { q, albumId }),
};

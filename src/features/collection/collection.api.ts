import { api } from '@/lib/http';

import type {
  CollectionCardItem,
  CollectionCardsMeta,
  CollectionCardsParams,
  CollectionSummary,
} from './collection.types';

export const collectionApi = {
  getSummary: () => api.get<CollectionSummary>('/collections/me/summary'),
  listCards: (params: CollectionCardsParams) =>
    api.getPage<CollectionCardItem, CollectionCardsMeta>('/collections/me/cards', params),
};

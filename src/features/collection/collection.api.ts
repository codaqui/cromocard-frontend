import { api } from '@/lib/http';

import type { CollectionPrivacy } from './collection.types';

export const collectionApi = {
  getPrivacy: () => api.get<CollectionPrivacy>('/collections/me/privacy'),
  updatePrivacy: (input: CollectionPrivacy) =>
    api.patch<CollectionPrivacy>('/collections/me/privacy', input),
};

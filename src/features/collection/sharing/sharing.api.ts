import { api } from '@/lib/http';

import type {
  CollectionSharing,
  SharedCard,
  SharedCardsParams,
  SharedCollection,
} from './sharing.types';

const sharedPath = (username: string) => `/collections/shared/${encodeURIComponent(username)}`;

export const sharingApi = {
  getSharing: () => api.get<CollectionSharing>('/collections/me/sharing'),
  updateSharing: (isPublic: boolean) =>
    api.patch<CollectionSharing>('/collections/me', { isPublic }),
  generateShareLink: () => api.post<CollectionSharing>('/collections/me/share-link'),
  getSharedCollection: (username: string) => api.get<SharedCollection>(sharedPath(username)),
  listSharedAlbumCards: (username: string, albumId: string, params: SharedCardsParams) =>
    api.getPage<SharedCard>(`${sharedPath(username)}/albums/${albumId}/cards`, params),
};

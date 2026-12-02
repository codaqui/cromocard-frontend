import { api } from '@/lib/http';

import type { AlbumShare, SharedAlbum } from './album-share.types';

const sharePathOf = (albumId: string) => `/collections/me/albums/${albumId}/share`;

export const albumShareApi = {
  get: (albumId: string) => api.get<AlbumShare>(sharePathOf(albumId)),
  setShowMissing: (albumId: string, showMissingOnShare: boolean) =>
    api.patch<AlbumShare>(sharePathOf(albumId), { showMissingOnShare }),
  shared: (username: string, albumId: string) =>
    api.get<SharedAlbum>(`/collections/shared/${encodeURIComponent(username)}/albums/${albumId}`),
};

import { api } from '@/lib/http';

import type { AlbumCard, PublicAlbum } from './public-album.types';

const PAGE_SIZE = 8;

export const publicAlbumApi = {
  get: (id: string) => api.get<PublicAlbum>(`/albums/${id}`),
  cards: (id: string, q: string | undefined, page: number) =>
    api.getPage<AlbumCard>(`/albums/${id}/cards`, { q, page, pageSize: PAGE_SIZE }),
};

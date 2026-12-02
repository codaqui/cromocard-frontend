import { api } from '@/lib/http';

import type { AlbumCategoryOption } from './album-filter.types';

export const albumFilterApi = {
  categories: (albumId: string) =>
    api.get<AlbumCategoryOption[]>('/collections/me/categories', { albumId }),
};

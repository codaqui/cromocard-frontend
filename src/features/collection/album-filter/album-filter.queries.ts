import { useQuery } from '@tanstack/react-query';

import { albumFilterApi } from './album-filter.api';

export const albumFilterKeys = {
  categories: (albumId: string) => ['collection-album', albumId, 'categories'] as const,
};

export function useCollectionCategories(albumId: string) {
  return useQuery({
    queryKey: albumFilterKeys.categories(albumId),
    queryFn: () => albumFilterApi.categories(albumId),
  });
}

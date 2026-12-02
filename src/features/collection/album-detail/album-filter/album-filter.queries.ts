import { useQuery } from '@tanstack/react-query';

import { albumDetailKeys } from '../album-detail.keys';
import { albumFilterApi } from './album-filter.api';

export function useCollectionCategories(albumId: string) {
  return useQuery({
    queryKey: albumDetailKeys.categories(albumId),
    queryFn: () => albumFilterApi.categories(albumId),
  });
}

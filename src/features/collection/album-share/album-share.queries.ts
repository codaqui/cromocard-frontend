import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { albumShareApi } from './album-share.api';
import { albumShareKeys } from './album-share.keys';
import type { AlbumShare } from './album-share.types';

/** Lido a cada abertura do modal: a marcação do álbum muda os números do cartão (R3). */
export function useAlbumShare(albumId: string) {
  return useQuery({
    queryKey: albumShareKeys.share(albumId),
    queryFn: () => albumShareApi.get(albumId),
    refetchOnMount: 'always',
  });
}

/** A opção das faltantes muda na hora e volta ao que era se a API falhar (R8, "Salvo automaticamente"). */
export function useUpdateShowMissing(albumId: string) {
  const queryClient = useQueryClient();
  const queryKey = albumShareKeys.share(albumId);
  const write = (change: (share: AlbumShare) => AlbumShare) =>
    queryClient.setQueryData<AlbumShare>(queryKey, (share) => share && change(share));
  return useMutation({
    mutationFn: (showMissingOnShare: boolean) =>
      albumShareApi.setShowMissing(albumId, showMissingOnShare),
    onMutate: async (showMissingOnShare) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<AlbumShare>(queryKey);
      write((share) => ({ ...share, showMissingOnShare }));
      return previous;
    },
    onError: (_error, _value, previous) => {
      if (previous) queryClient.setQueryData(queryKey, previous);
    },
    onSuccess: (share) => queryClient.setQueryData(queryKey, share),
  });
}

export function useSharedAlbum(username: string, albumId: string) {
  return useQuery({
    queryKey: albumShareKeys.shared(username, albumId),
    queryFn: () => albumShareApi.shared(username, albumId),
  });
}

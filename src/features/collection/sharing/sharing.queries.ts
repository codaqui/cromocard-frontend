import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { collectionKeys } from '../collection.queries';
import { sharingApi } from './sharing.api';
import type { CollectionSharing, SharedCardsParams } from './sharing.types';

export const sharingKeys = {
  sharing: () => [...collectionKeys.all, 'sharing'] as const,
  shared: (username: string) => ['shared-collection', username] as const,
  sharedCards: (username: string, albumId: string, params: SharedCardsParams) =>
    [...sharingKeys.shared(username), albumId, params] as const,
};

export function useCollectionSharing() {
  return useQuery({ queryKey: sharingKeys.sharing(), queryFn: sharingApi.getSharing });
}

function useSharingMutation<T>(mutationFn: (input: T) => Promise<CollectionSharing>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (sharing) => queryClient.setQueryData(sharingKeys.sharing(), sharing),
  });
}

export function useUpdateSharing() {
  return useSharingMutation((isPublic: boolean) => sharingApi.updateSharing(isPublic));
}

export function useGenerateShareLink() {
  return useSharingMutation<void>(() => sharingApi.generateShareLink());
}

export function useSharedCollection(username: string) {
  return useQuery({
    queryKey: sharingKeys.shared(username),
    queryFn: () => sharingApi.getSharedCollection(username),
  });
}

export function useSharedAlbumCards(username: string, albumId: string, params: SharedCardsParams) {
  return useQuery({
    queryKey: sharingKeys.sharedCards(username, albumId, params),
    queryFn: () => sharingApi.listSharedAlbumCards(username, albumId, params),
    placeholderData: keepPreviousData,
  });
}

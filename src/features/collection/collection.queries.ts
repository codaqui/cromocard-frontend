import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { collectionApi } from './collection.api';
import type { AlbumsSort, CollectionCardsParams, CollectionPrivacy } from './collection.types';

export const collectionKeys = {
  all: ['collection'] as const,
  summary: () => [...collectionKeys.all, 'summary'] as const,
  cards: (params: CollectionCardsParams) => [...collectionKeys.all, 'cards', params] as const,
  albums: (sort: AlbumsSort) => [...collectionKeys.all, 'albums', sort] as const,
  privacy: () => [...collectionKeys.all, 'privacy'] as const,
  sharing: () => [...collectionKeys.all, 'sharing'] as const,
};

export function useCollectionSummary() {
  return useQuery({ queryKey: collectionKeys.summary(), queryFn: collectionApi.getSummary });
}

export function useMyAlbums(sort: AlbumsSort) {
  return useQuery({
    queryKey: collectionKeys.albums(sort),
    queryFn: () => collectionApi.listMyAlbums(sort),
    placeholderData: keepPreviousData,
  });
}

export function useCollectionCards(params: CollectionCardsParams) {
  return useQuery({
    queryKey: collectionKeys.cards(params),
    queryFn: () => collectionApi.listCards(params),
    placeholderData: keepPreviousData,
  });
}

export function useRemoveAlbum(onRemoved: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: collectionApi.removeAlbum,
    onSuccess: () => {
      onRemoved();
      return queryClient.invalidateQueries({ queryKey: collectionKeys.all });
    },
  });
}

export function useCollectionPrivacy() {
  return useQuery({ queryKey: collectionKeys.privacy(), queryFn: collectionApi.getPrivacy });
}

/**
 * A única gravação da coleção pública (`PATCH /collections/me/privacy`), usada pela seção Privacidade (CCD051) e pelo
 * modal Compartilhar coleção (CCD012): atualiza as duas leituras para as telas não ficarem com valores diferentes.
 */
export function useUpdateCollectionPrivacy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: collectionApi.updatePrivacy,
    onSuccess: (privacy) => {
      queryClient.setQueryData(collectionKeys.privacy(), privacy);
      queryClient.setQueryData<CollectionPrivacy>(
        collectionKeys.sharing(),
        (sharing) => sharing && { ...sharing, ...privacy },
      );
    },
  });
}

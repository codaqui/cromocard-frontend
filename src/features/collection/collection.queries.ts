import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { collectionApi } from './collection.api';
import type { CollectionCardsParams } from './collection.types';

export const collectionKeys = {
  all: ['collection'] as const,
  summary: () => [...collectionKeys.all, 'summary'] as const,
  cards: (params: CollectionCardsParams) => [...collectionKeys.all, 'cards', params] as const,
  privacy: () => [...collectionKeys.all, 'privacy'] as const,
};

export function useCollectionSummary() {
  return useQuery({ queryKey: collectionKeys.summary(), queryFn: collectionApi.getSummary });
}

export function useCollectionCards(params: CollectionCardsParams) {
  return useQuery({
    queryKey: collectionKeys.cards(params),
    queryFn: () => collectionApi.listCards(params),
    placeholderData: keepPreviousData,
  });
}

export function useCollectionPrivacy() {
  return useQuery({ queryKey: collectionKeys.privacy(), queryFn: collectionApi.getPrivacy });
}

export function useUpdateCollectionPrivacy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: collectionApi.updatePrivacy,
    onSuccess: (privacy) => queryClient.setQueryData(collectionKeys.privacy(), privacy),
  });
}

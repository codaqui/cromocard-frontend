import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { collectionApi } from './collection.api';

export const collectionKeys = {
  privacy: () => ['collection', 'privacy'] as const,
};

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

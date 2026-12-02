import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { customerRequestsApi } from './customer-requests.api';

export const MY_REQUESTS_PREVIEW_SIZE = 3;

export const customerRequestsKeys = {
  all: ['catalog-requests', 'customer'] as const,
  options: () => [...customerRequestsKeys.all, 'options'] as const,
  mine: () => [...customerRequestsKeys.all, 'mine'] as const,
};

export function useRequestOptions() {
  return useQuery({
    queryKey: customerRequestsKeys.options(),
    queryFn: customerRequestsApi.options,
  });
}

export function useMyCatalogRequests() {
  return useQuery({
    queryKey: customerRequestsKeys.mine(),
    queryFn: () => customerRequestsApi.listMine({ pageSize: MY_REQUESTS_PREVIEW_SIZE }),
  });
}

export function useCreateCatalogRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: customerRequestsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerRequestsKeys.mine() }),
  });
}

export function useUploadRequestImage() {
  return useMutation({ mutationFn: customerRequestsApi.uploadImage });
}

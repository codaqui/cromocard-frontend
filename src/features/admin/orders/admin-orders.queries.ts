import {
  keepPreviousData,
  type QueryKey,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { toApiError } from '@/lib/api-error';

import { adminOrdersApi } from './admin-orders.api';
import type { AdminOrderDetail, AdminOrdersFilters } from './admin-orders.types';

const ORDER_ALREADY_CLOSED = 'ORDER_ALREADY_CLOSED';

export const adminOrdersKeys = {
  all: ['admin', 'orders'] as const,
  summary: () => [...adminOrdersKeys.all, 'summary'] as const,
  lists: () => [...adminOrdersKeys.all, 'list'] as const,
  list: (filters: AdminOrdersFilters) => [...adminOrdersKeys.lists(), filters] as const,
  detail: (id: string) => [...adminOrdersKeys.all, 'detail', id] as const,
};

export function useAdminOrdersSummary() {
  return useQuery({ queryKey: adminOrdersKeys.summary(), queryFn: adminOrdersApi.summary });
}

export function useAdminOrders(filters: AdminOrdersFilters) {
  return useQuery({
    queryKey: adminOrdersKeys.list(filters),
    queryFn: () => adminOrdersApi.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useAdminOrder(id: string) {
  return useQuery({
    queryKey: adminOrdersKeys.detail(id),
    queryFn: () => adminOrdersApi.detail(id),
  });
}

function useOrderCache(id: string) {
  const queryClient = useQueryClient();
  const refresh = (...queryKeys: QueryKey[]) =>
    queryKeys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }));
  return {
    storeUpdated: (order: AdminOrderDetail) => {
      queryClient.setQueryData(adminOrdersKeys.detail(id), order);
      refresh(adminOrdersKeys.lists(), adminOrdersKeys.summary());
    },
    refreshAll: () =>
      refresh(adminOrdersKeys.detail(id), adminOrdersKeys.lists(), adminOrdersKeys.summary()),
    refreshIfClosed: (error: unknown) => {
      if (toApiError(error).code !== ORDER_ALREADY_CLOSED) return;
      refresh(adminOrdersKeys.detail(id), adminOrdersKeys.lists());
    },
  };
}

export function useCancelAdminOrder(id: string) {
  const cache = useOrderCache(id);
  return useMutation({
    mutationFn: (reason: string) => adminOrdersApi.cancel(id, reason),
    onSuccess: cache.storeUpdated,
    onError: cache.refreshIfClosed,
  });
}

export function useReleaseAdminOrder(id: string) {
  const cache = useOrderCache(id);
  return useMutation({
    mutationFn: () => adminOrdersApi.release(id),
    onSuccess: cache.storeUpdated,
    onError: cache.refreshAll,
  });
}

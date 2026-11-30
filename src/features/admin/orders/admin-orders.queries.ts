import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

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

function useOrderActionCallbacks(id: string) {
  const queryClient = useQueryClient();
  return {
    onSuccess: (order: AdminOrderDetail) => {
      queryClient.setQueryData(adminOrdersKeys.detail(id), order);
      void queryClient.invalidateQueries({ queryKey: adminOrdersKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: adminOrdersKeys.summary() });
    },
    onError: (error: unknown) => {
      if (toApiError(error).code !== ORDER_ALREADY_CLOSED) return;
      void queryClient.invalidateQueries({ queryKey: adminOrdersKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: adminOrdersKeys.lists() });
    },
  };
}

export function useCancelAdminOrder(id: string) {
  return useMutation({
    mutationFn: (reason: string) => adminOrdersApi.cancel(id, reason),
    ...useOrderActionCallbacks(id),
  });
}

export function useReleaseAdminOrder(id: string) {
  return useMutation({
    mutationFn: () => adminOrdersApi.release(id),
    ...useOrderActionCallbacks(id),
  });
}

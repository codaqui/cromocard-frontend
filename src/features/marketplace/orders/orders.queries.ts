import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ordersApi } from './orders.api';
import type { OrderDetail, OrdersQuery } from './orders.types';

export const ordersKeys = {
  all: ['orders'] as const,
  lists: () => [...ordersKeys.all, 'list'] as const,
  list: (query: OrdersQuery) => [...ordersKeys.lists(), query] as const,
  detail: (orderId: string) => [...ordersKeys.all, 'detail', orderId] as const,
};

export function useMyOrders(query: OrdersQuery) {
  return useQuery({
    queryKey: ordersKeys.list(query),
    queryFn: () => ordersApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useOrderDetail(orderId: string) {
  return useQuery({
    queryKey: ordersKeys.detail(orderId),
    queryFn: () => ordersApi.detail(orderId),
    retry: false,
  });
}

function useStoreUpdatedOrder(orderId: string) {
  const queryClient = useQueryClient();
  return (order: OrderDetail) => {
    queryClient.setQueryData(ordersKeys.detail(orderId), order);
    void queryClient.invalidateQueries({ queryKey: ordersKeys.detail(orderId) });
    void queryClient.invalidateQueries({ queryKey: ordersKeys.lists() });
  };
}

export function useConfirmReceipt(orderId: string) {
  const storeUpdatedOrder = useStoreUpdatedOrder(orderId);
  return useMutation({
    mutationFn: () => ordersApi.confirmReceipt(orderId),
    onSuccess: storeUpdatedOrder,
  });
}

export function useReportProblem(orderId: string) {
  const storeUpdatedOrder = useStoreUpdatedOrder(orderId);
  return useMutation({
    mutationFn: (description: string) => ordersApi.reportProblem(orderId, description),
    onSuccess: storeUpdatedOrder,
  });
}

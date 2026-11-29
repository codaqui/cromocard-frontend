import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { ordersApi } from './orders.api';
import type { OrdersQuery } from './orders.types';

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

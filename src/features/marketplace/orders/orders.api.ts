import { api } from '@/lib/http';

import type { OrderDetail, OrderListItem, OrdersPage, OrdersQuery } from './orders.types';

export const ORDERS_PAGE_SIZE = 20;

export const ordersApi = {
  list: async ({ status, page }: OrdersQuery): Promise<OrdersPage> => {
    const params = { status, page, pageSize: ORDERS_PAGE_SIZE };
    const { data, meta } = await api.getWithMeta<OrderListItem[], OrdersPage['meta']>(
      '/orders',
      params,
    );
    return { items: data, meta };
  },
  detail: (orderId: string) => api.get<OrderDetail>(`/orders/${orderId}`),
  confirmReceipt: (orderId: string) => api.post<OrderDetail>(`/orders/${orderId}/confirm-receipt`),
  reportProblem: (orderId: string, description: string) =>
    api.post<OrderDetail>(`/orders/${orderId}/problem`, { description }),
};

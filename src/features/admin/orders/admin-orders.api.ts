import { api } from '@/lib/http';

import type {
  AdminOrderDetail,
  AdminOrderListItem,
  AdminOrdersFilters,
  AdminOrdersMeta,
  AdminOrdersSummary,
} from './admin-orders.types';

export const ADMIN_ORDERS_PAGE_SIZE = 8;

const BASE_PATH = '/admin/orders';

function listParamsOf({ tab, period, q, page }: AdminOrdersFilters) {
  return { tab, period, q: q || undefined, page, pageSize: ADMIN_ORDERS_PAGE_SIZE };
}

export const adminOrdersApi = {
  summary: () => api.get<AdminOrdersSummary>(`${BASE_PATH}/summary`),
  list: (filters: AdminOrdersFilters) =>
    api.getPage<AdminOrderListItem, AdminOrdersMeta>(BASE_PATH, listParamsOf(filters)),
  detail: (id: string) => api.get<AdminOrderDetail>(`${BASE_PATH}/${id}`),
  cancel: (id: string, reason: string) =>
    api.post<AdminOrderDetail>(`${BASE_PATH}/${id}/cancel`, { reason }),
  release: (id: string) => api.post<AdminOrderDetail>(`${BASE_PATH}/${id}/release`),
};

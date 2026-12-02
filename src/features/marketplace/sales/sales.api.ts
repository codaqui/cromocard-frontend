import { api } from '@/lib/http';

import type {
  Agency,
  GeneratedLabel,
  SaleDetail,
  SaleListItem,
  SalesPage,
  SalesQuery,
} from './sales.types';

export const SALES_PAGE_SIZE = 20;

export const salesApi = {
  list: async ({ tab, period, page }: SalesQuery): Promise<SalesPage> => {
    const params = { tab, period, page, pageSize: SALES_PAGE_SIZE };
    const { data, meta } = await api.getWithMeta<SaleListItem[], SalesPage['meta']>(
      '/sales',
      params,
    );
    return { items: data, meta };
  },
  detail: (saleId: string) => api.get<SaleDetail>(`/sales/${saleId}`),
  agencies: (saleId: string) => api.get<Agency[]>(`/sales/${saleId}/agencies`),
  purchaseLabel: (saleId: string, agencyId?: string) =>
    api.post<GeneratedLabel>(`/sales/${saleId}/shipping-label`, agencyId ? { agencyId } : {}),
  printUrl: async (saleId: string) =>
    (await api.get<{ url: string }>(`/sales/${saleId}/shipping-label`)).url,
};

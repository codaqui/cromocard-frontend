import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { salesApi } from './sales.api';
import type { SalesQuery } from './sales.types';

export const salesKeys = {
  all: ['sales'] as const,
  lists: () => [...salesKeys.all, 'list'] as const,
  list: (query: SalesQuery) => [...salesKeys.lists(), query] as const,
  detail: (saleId: string) => [...salesKeys.all, 'detail', saleId] as const,
  agencies: (saleId: string) => [...salesKeys.all, 'agencies', saleId] as const,
};

export function useSales(query: SalesQuery) {
  return useQuery({
    queryKey: salesKeys.list(query),
    queryFn: () => salesApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useSaleDetail(saleId: string) {
  return useQuery({
    queryKey: salesKeys.detail(saleId),
    queryFn: () => salesApi.detail(saleId),
    retry: false,
  });
}

export function useAgencies(saleId: string, enabled: boolean) {
  return useQuery({
    queryKey: salesKeys.agencies(saleId),
    queryFn: () => salesApi.agencies(saleId),
    enabled,
    retry: false,
  });
}

export function usePurchaseLabel(saleId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (agencyId?: string) => salesApi.purchaseLabel(saleId, agencyId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: salesKeys.all }),
  });
}

export function usePrintLabel(saleId: string) {
  return useMutation({ mutationFn: () => salesApi.printUrl(saleId) });
}

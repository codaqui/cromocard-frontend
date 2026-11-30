import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { checkoutApi } from './checkout.api';
import type { CreateOrderBody, NewAddress, OrderResult } from './checkout.types';

export const POLL_INTERVAL_MS = 2000;

export const checkoutKeys = {
  all: ['checkout'] as const,
  detail: (listingId: string) => [...checkoutKeys.all, listingId] as const,
  quotes: (listingId: string, addressId: string | null) =>
    [...checkoutKeys.all, listingId, 'quotes', addressId] as const,
  order: (orderId: string) => ['orders', orderId] as const,
};

export function useCheckout(listingId: string) {
  return useQuery({
    queryKey: checkoutKeys.detail(listingId),
    queryFn: () => checkoutApi.get(listingId),
    retry: false,
  });
}

export function useShippingQuotes(listingId: string, addressId: string | null) {
  return useQuery({
    queryKey: checkoutKeys.quotes(listingId, addressId),
    queryFn: addressId ? () => checkoutApi.quote(listingId, addressId) : skipToken,
    retry: false,
  });
}

export function useCreateAddress(listingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (address: NewAddress) => checkoutApi.createAddress(address),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: checkoutKeys.detail(listingId) }),
  });
}

export function usePlaceOrder() {
  return useMutation({ mutationFn: (body: CreateOrderBody) => checkoutApi.placeOrder(body) });
}

export function useOrderResult(orderId: string, polling: boolean) {
  return useQuery({
    queryKey: checkoutKeys.order(orderId),
    queryFn: () => checkoutApi.getOrder(orderId),
    refetchInterval: (query) =>
      polling && isAwaiting(query.state.data) ? POLL_INTERVAL_MS : false,
  });
}

export function useCancelCheckout(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => checkoutApi.cancelCheckout(orderId),
    onSuccess: (order) => queryClient.setQueryData(checkoutKeys.order(orderId), order),
  });
}

function isAwaiting(order: OrderResult | undefined): boolean {
  return order?.status === 'AWAITING_PAYMENT';
}

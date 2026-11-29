import { api } from '@/lib/http';

import type {
  Address,
  Checkout,
  CreateOrderBody,
  NewAddress,
  OrderResult,
  PlacedOrder,
  ShippingOption,
} from './checkout.types';

export const checkoutApi = {
  get: (listingId: string) => api.get<Checkout>(`/listings/${listingId}/checkout`),
  quote: (listingId: string, addressId: string) =>
    api.post<ShippingOption[]>(`/listings/${listingId}/shipping-quotes`, { addressId }),
  createAddress: (address: NewAddress) => api.post<Address>('/me/addresses', address),
  placeOrder: (body: CreateOrderBody) => api.post<PlacedOrder>('/orders', body),
  getOrder: (orderId: string) => api.get<OrderResult>(`/orders/${orderId}`),
  cancelCheckout: (orderId: string) => api.post<OrderResult>(`/orders/${orderId}/cancel-checkout`),
};

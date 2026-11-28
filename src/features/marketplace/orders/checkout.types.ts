import type { SellerLocation } from '../listings/listing-detail.types';

export interface Address {
  id: string;
  label: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  isPrimary: boolean;
}

export interface CheckoutListing {
  id: string;
  price: string;
  card: {
    id: string;
    name: string;
    number: string | null;
    frontImageUrl: string | null;
    albumTitle: string | null;
  };
  condition: { name: string } | null;
  seller: { id: string; username: string | null; location: SellerLocation | null };
}

export interface Checkout {
  listing: CheckoutListing;
  addresses: Address[];
  defaultAddressId: string | null;
  cpfRequired: boolean;
}

export interface ShippingOption {
  serviceId: string;
  carrier: 'Correios' | 'Jadlog';
  service: string;
  price: string;
  deliveryDays: number;
}

export type OrderStatus =
  'AWAITING_PAYMENT' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'COMPLETED' | 'CANCELED';

export interface OrderResult {
  id: string;
  code: number;
  status: OrderStatus;
  cardName: string;
  totalAmount: string;
  cancelReason: string | null;
  listingId: string;
}

export interface CreateOrderBody {
  listingId: string;
  addressId: string;
  shippingServiceId: string;
  cpf?: string;
}

export interface PlacedOrder {
  order: OrderResult;
  checkoutUrl: string;
}

export interface NewAddress {
  label: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

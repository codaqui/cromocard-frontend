import type { OrderResult, OrderStatus } from './checkout.types';

export type OrderTab = OrderStatus | 'ALL';

export type StatusCounts = Record<OrderTab, number>;

export interface OrderListItem {
  id: string;
  code: number;
  status: OrderStatus;
  createdAt: string;
  totalAmount: string;
  card: { name: string; frontImageUrl: string | null };
  seller: { username: string | null; name: string };
}

export interface OrdersPage {
  items: OrderListItem[];
  meta: { page: number; pageSize: number; total: number; totalPages: number; counts: StatusCounts };
}

export interface OrdersQuery {
  status?: OrderStatus;
  page: number;
}

export interface OrderTimeline {
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  releasedAt: string | null;
}

export interface ShippingAddress {
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface OrderDetail extends OrderResult {
  createdAt: string;
  itemsAmount: string;
  shippingAmount: string;
  shippingMethod: string;
  trackingCode: string | null;
  trackingUrl: string | null;
  card: {
    name: string;
    number: string | null;
    frontImageUrl: string | null;
    albumName: string | null;
    condition: string | null;
  };
  seller: { username: string | null; name: string; city: string | null; state: string | null };
  buyerName: string;
  shippingAddress: ShippingAddress;
  timeline: OrderTimeline;
  releaseAt: string | null;
  canConfirmReceipt: boolean;
  canReportProblem: boolean;
  problemReportedAt: string | null;
  refunded: boolean;
  refundedAt: string | null;
}

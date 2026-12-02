import type { OrderStatus } from '@/features/marketplace';
import type { PaginatedResponse, PaginationMeta } from '@/types/api';

export type { OrderStatus };

export const ADMIN_ORDER_TABS = [
  'ALL',
  'AWAITING_PAYMENT',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'COMPLETED',
  'CANCELED',
  'PROBLEM_REPORTED',
] as const;

export type AdminOrderTab = (typeof ADMIN_ORDER_TABS)[number];

export type AdminOrderPeriod = '7' | '30' | '90' | 'all';

export type StatusDetail =
  | { kind: 'RESERVED_UNTIL'; at: string }
  | { kind: 'SHIP_BY'; at: string }
  | { kind: 'NO_LABEL_FOR'; days: number }
  | { kind: 'SHIPPED_VIA'; service: string }
  | { kind: 'RELEASES_ON'; at: string }
  | { kind: 'TRANSFER_FAILED' }
  | { kind: 'RELEASED_ON'; at: string }
  | { kind: 'REFUNDED' };

export interface AdminOrderPerson {
  id: string;
  name: string;
  username: string | null;
}

export interface AdminOrderListItem {
  id: string;
  code: number;
  createdAt: string;
  status: OrderStatus;
  card: { name: string; frontImageUrl: string | null };
  buyer: AdminOrderPerson;
  seller: AdminOrderPerson;
  totalAmount: string;
  late: boolean;
  releasePending: boolean;
  problemReported: boolean;
  statusDetail: StatusDetail | null;
}

export interface AdminOrderTimeline {
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  releaseAt: string | null;
  releasedAt: string | null;
  canceledAt: string | null;
}

export interface AdminOrderPayment {
  itemsAmount: string;
  shippingAmount: string;
  shippingMethod: string;
  totalAmount: string;
  platformFee: string;
  sellerNetAmount: string;
  chargeId: string | null;
  transferId: string | null;
}

export interface AdminOrderDetail extends AdminOrderListItem {
  card: {
    name: string;
    frontImageUrl: string | null;
    category: string | null;
    album: string | null;
    condition: string;
  };
  seller: AdminOrderPerson & { stripeAccountReady: boolean };
  timeline: AdminOrderTimeline;
  releaseDays: number;
  payment: AdminOrderPayment;
  shipping: { method: string; trackingCode: string | null; trackingUrl: string | null };
  problem: { description: string; reportedAt: string } | null;
  cancelReason: string | null;
  actions: { canCancel: boolean; canRelease: boolean };
}

export interface AdminOrdersSummary {
  custody: { amount: string; orders: number };
  toReleaseIn7Days: { amount: string; orders: number };
  releasedThisMonth: { amount: string; orders: number };
  pendingTransfers: { orders: number };
}

export type AdminOrderCounts = Record<AdminOrderTab, number>;

export interface AdminOrdersMeta extends PaginationMeta {
  counts: AdminOrderCounts;
}

export type AdminOrdersPage = PaginatedResponse<AdminOrderListItem, AdminOrdersMeta>;

export interface OrderNotice {
  message: string;
  detail: string;
}

export interface AdminOrdersFilters {
  tab: AdminOrderTab;
  period: AdminOrderPeriod;
  q: string;
  page: number;
}

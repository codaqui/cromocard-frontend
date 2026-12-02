import type { OrderDetail, OrderListItem, OrdersPage, StatusCounts } from '../orders.types';

export const deliveredOrder: OrderDetail = {
  id: 'o-messi',
  code: 88213,
  status: 'DELIVERED',
  cardName: 'Lionel Messi',
  totalAmount: '1788.40',
  cancelReason: null,
  listingId: 'l-messi',
  createdAt: '2026-11-18T17:30:00Z',
  itemsAmount: '1750.00',
  shippingAmount: '38.40',
  shippingMethod: 'Correios SEDEX',
  trackingCode: 'AA123456789BR',
  trackingUrl: 'https://rastreio/AA123456789BR',
  card: {
    name: 'Lionel Messi',
    number: '10',
    frontImageUrl: 'https://img/messi.png',
    albumName: 'Copa do Mundo 2026',
    condition: 'Bom',
  },
  seller: { username: 'tiago_trocas', name: 'Tiago', city: 'São Paulo', state: 'SP' },
  buyerName: 'Gabriel Nascimento',
  shippingAddress: {
    street: 'Av. Paulista',
    number: '1800',
    complement: 'Apto 142',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01310-200',
  },
  timeline: {
    paidAt: '2026-11-18T17:32:00Z',
    shippedAt: '2026-11-19T12:12:00Z',
    deliveredAt: '2026-11-20T13:05:00Z',
    releasedAt: null,
  },
  releaseAt: '2026-11-27T13:05:00Z',
  canConfirmReceipt: true,
  canReportProblem: true,
  problemReportedAt: null,
  refunded: false,
  refundedAt: null,
};

export const orderWith = (overrides: Partial<OrderDetail>): OrderDetail => ({
  ...deliveredOrder,
  ...overrides,
});

const pending = { paidAt: null, shippedAt: null, deliveredAt: null, releasedAt: null };

export const awaitingOrder = orderWith({
  status: 'AWAITING_PAYMENT',
  timeline: pending,
  trackingCode: null,
  trackingUrl: null,
  releaseAt: null,
  canConfirmReceipt: false,
  canReportProblem: false,
});

export const completedOrder = orderWith({
  status: 'COMPLETED',
  timeline: { ...deliveredOrder.timeline, releasedAt: '2026-11-27T13:05:00Z' },
  releaseAt: null,
  canConfirmReceipt: false,
  canReportProblem: false,
});

export const listItem = (id: string, overrides: Partial<OrderListItem> = {}): OrderListItem => ({
  id,
  code: 88213,
  status: 'DELIVERED',
  createdAt: '2026-11-18T17:30:00Z',
  totalAmount: '1788.40',
  card: { name: 'Lionel Messi', frontImageUrl: 'https://img/messi.png' },
  seller: { username: 'tiago_trocas', name: 'Tiago' },
  ...overrides,
});

export const counts = (overrides: Partial<StatusCounts> = {}): StatusCounts => ({
  ALL: 0,
  AWAITING_PAYMENT: 0,
  PAID: 0,
  SHIPPED: 0,
  DELIVERED: 0,
  COMPLETED: 0,
  CANCELED: 0,
  ...overrides,
});

export const ordersPage = (
  items: OrderListItem[],
  overrides: Partial<OrdersPage['meta']> = {},
) => ({
  items,
  meta: {
    page: 1,
    pageSize: 20,
    total: items.length,
    totalPages: items.length ? 1 : 0,
    counts: counts({ ALL: items.length }),
    ...overrides,
  },
});

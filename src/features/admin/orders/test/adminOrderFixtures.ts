import type {
  AdminOrderDetail,
  AdminOrderListItem,
  AdminOrdersPage,
  AdminOrdersSummary,
  OrderStatus,
  StatusDetail,
} from '../admin-orders.types';

interface RowSeed {
  code: number;
  createdAt: string;
  card: string;
  buyer: string;
  seller: string;
  total: string;
  status: OrderStatus;
  statusDetail: StatusDetail | null;
}

const person = (username: string) => ({ id: `u-${username}`, name: username, username });

function rowOf(seed: RowSeed): AdminOrderListItem {
  return {
    id: `o-${seed.code}`,
    code: seed.code,
    createdAt: seed.createdAt,
    status: seed.status,
    card: { name: seed.card, frontImageUrl: `https://img/${seed.code}.png` },
    buyer: person(seed.buyer),
    seller: person(seed.seller),
    totalAmount: seed.total,
    late: false,
    releasePending: false,
    problemReported: false,
    statusDetail: seed.statusDetail,
  };
}

export const listRows: AdminOrderListItem[] = [
  rowOf({
    code: 10482,
    createdAt: '2026-11-18T12:00:00Z',
    card: 'Charizard VMAX Shiny',
    buyer: 'gabriel12',
    seller: 'slabvault_br',
    total: '1788.40',
    status: 'DELIVERED',
    statusDetail: { kind: 'RELEASES_ON', at: '2026-11-26T02:00:00Z' },
  }),
  rowOf({
    code: 10479,
    createdAt: '2026-11-17T12:00:00Z',
    card: 'Luffy Gear 5',
    buyer: 'ana.tcg',
    seller: 'rossi_cards',
    total: '298.40',
    status: 'SHIPPED',
    statusDetail: { kind: 'SHIPPED_VIA', service: 'Correios PAC' },
  }),
  {
    ...rowOf({
      code: 10477,
      createdAt: '2026-11-16T12:00:00Z',
      card: 'Mago Negro',
      buyer: 'thiago_tcg',
      seller: 'slabvault_br',
      total: '158.40',
      status: 'PAID',
      statusDetail: { kind: 'NO_LABEL_FOR', days: 3 },
    }),
    late: true,
  },
  rowOf({
    code: 10476,
    createdAt: '2026-11-16T11:00:00Z',
    card: 'Pikachu Edição Comemorativa',
    buyer: 'lu.cards',
    seller: 'rossi_cards',
    total: '228.40',
    status: 'PAID',
    statusDetail: { kind: 'SHIP_BY', at: '2026-11-19T02:30:00Z' },
  }),
  {
    ...rowOf({
      code: 10471,
      createdAt: '2026-11-15T12:00:00Z',
      card: 'Mox Diamond',
      buyer: 'felipe_r',
      seller: 'mtg_vault',
      total: '988.40',
      status: 'DELIVERED',
      statusDetail: { kind: 'TRANSFER_FAILED' },
    }),
    releasePending: true,
  },
  rowOf({
    code: 10468,
    createdAt: '2026-11-14T12:00:00Z',
    card: 'Messi carta especial',
    buyer: 'gabriel12',
    seller: 'panini_br',
    total: '123.40',
    status: 'COMPLETED',
    statusDetail: { kind: 'RELEASED_ON', at: '2026-11-16T15:00:00Z' },
  }),
  rowOf({
    code: 10460,
    createdAt: '2026-11-12T15:00:00Z',
    card: 'Charizard VMAX #SV107',
    buyer: 'marcos_poke',
    seller: 'slabvault_br',
    total: '1828.40',
    status: 'CANCELED',
    statusDetail: { kind: 'REFUNDED' },
  }),
  rowOf({
    code: 10458,
    createdAt: '2026-11-13T01:00:00Z',
    card: 'Luffy Gear 5',
    buyer: 'pedro.mtg',
    seller: 'rossi_cards',
    total: '298.40',
    status: 'AWAITING_PAYMENT',
    statusDetail: { kind: 'RESERVED_UNTIL', at: '2026-11-13T01:42:00Z' },
  }),
];

export const problemRow: AdminOrderListItem = {
  ...rowOf({
    code: 10475,
    createdAt: '2026-11-16T10:00:00Z',
    card: 'Neymar Jr Holo',
    buyer: 'ana.tcg',
    seller: 'panini_br',
    total: '88.40',
    status: 'DELIVERED',
    statusDetail: null,
  }),
  problemReported: true,
};

export const tabCounts = {
  ALL: 312,
  AWAITING_PAYMENT: 2,
  PAID: 6,
  SHIPPED: 8,
  DELIVERED: 9,
  COMPLETED: 271,
  CANCELED: 16,
  PROBLEM_REPORTED: 1,
};

export function ordersPage(
  rows: AdminOrderListItem[] = listRows,
  meta: Partial<AdminOrdersPage['meta']> = {},
): AdminOrdersPage {
  return {
    data: rows,
    meta: { page: 1, pageSize: 8, total: 312, totalPages: 39, counts: tabCounts, ...meta },
  };
}

export const emptyCounts = {
  ALL: 0,
  AWAITING_PAYMENT: 0,
  PAID: 0,
  SHIPPED: 0,
  DELIVERED: 0,
  COMPLETED: 0,
  CANCELED: 0,
  PROBLEM_REPORTED: 0,
};

export const ordersSummary: AdminOrdersSummary = {
  custody: { amount: '18420.00', orders: 23 },
  toReleaseIn7Days: { amount: '6180.00', orders: 9 },
  releasedThisMonth: { amount: '41250.00', orders: 38 },
  pendingTransfers: { orders: 1 },
};

export const deliveredOrder: AdminOrderDetail = {
  id: 'o-10482',
  code: 10482,
  createdAt: '2026-11-14T13:20:00Z',
  status: 'DELIVERED',
  card: {
    name: 'Charizard VMAX Shiny',
    frontImageUrl: 'https://img/charizard.png',
    category: 'Pokémon TCG',
    album: 'Espada & Escudo',
    condition: 'Near Mint',
  },
  buyer: { id: 'u-gabriel', name: 'Gabriel Souza', username: 'gabriel12' },
  seller: {
    id: 'u-slab',
    name: 'Slab Vault Trading',
    username: 'slabvault_br',
    stripeAccountReady: true,
  },
  totalAmount: '1788.40',
  late: false,
  releasePending: false,
  problemReported: false,
  statusDetail: { kind: 'RELEASES_ON', at: '2026-11-26T02:00:00Z' },
  timeline: {
    paidAt: '2026-11-14T13:32:00Z',
    shippedAt: '2026-11-15T12:10:00Z',
    deliveredAt: '2026-11-18T17:05:00Z',
    releaseAt: '2026-11-26T02:00:00Z',
    releasedAt: null,
    canceledAt: null,
  },
  releaseDays: 7,
  payment: {
    itemsAmount: '1750.00',
    shippingAmount: '38.40',
    shippingMethod: 'Correios SEDEX',
    totalAmount: '1788.40',
    platformFee: '87.50',
    sellerNetAmount: '1662.50',
    chargeId: 'ch_3QK2Lm9xYz8fA',
    transferId: null,
  },
  shipping: {
    method: 'Correios SEDEX',
    trackingCode: 'AA123456789BR',
    trackingUrl: 'https://melhorenvio.com.br/rastreio/AA123456789BR',
  },
  problem: null,
  cancelReason: null,
  actions: { canCancel: true, canRelease: true },
};

export const paidOrder: AdminOrderDetail = {
  ...deliveredOrder,
  status: 'PAID',
  statusDetail: { kind: 'SHIP_BY', at: '2026-11-16T13:32:00Z' },
  timeline: { ...deliveredOrder.timeline, shippedAt: null, deliveredAt: null, releaseAt: null },
  shipping: { method: 'Correios SEDEX', trackingCode: null, trackingUrl: null },
  actions: { canCancel: true, canRelease: false },
};

export const completedOrder: AdminOrderDetail = {
  ...deliveredOrder,
  status: 'COMPLETED',
  statusDetail: { kind: 'RELEASED_ON', at: '2026-11-21T13:00:00Z' },
  timeline: { ...deliveredOrder.timeline, releaseAt: null, releasedAt: '2026-11-21T13:00:00Z' },
  payment: { ...deliveredOrder.payment, transferId: 'tr_1QK2Lm9xYz7Bc' },
  actions: { canCancel: false, canRelease: false },
};

export const canceledOrder: AdminOrderDetail = {
  ...deliveredOrder,
  status: 'CANCELED',
  statusDetail: { kind: 'REFUNDED' },
  timeline: { ...deliveredOrder.timeline, releaseAt: null, canceledAt: '2026-11-20T02:15:00Z' },
  cancelReason: 'Carta chegou trocada.',
  actions: { canCancel: false, canRelease: false },
};

export const awaitingOrder: AdminOrderDetail = {
  ...deliveredOrder,
  status: 'AWAITING_PAYMENT',
  statusDetail: { kind: 'RESERVED_UNTIL', at: '2026-11-14T13:50:00Z' },
  timeline: {
    paidAt: null,
    shippedAt: null,
    deliveredAt: null,
    releaseAt: null,
    releasedAt: null,
    canceledAt: null,
  },
  payment: { ...deliveredOrder.payment, chargeId: null },
  shipping: { method: 'Correios SEDEX', trackingCode: null, trackingUrl: null },
  actions: { canCancel: false, canRelease: false },
};

export const problemOrder: AdminOrderDetail = {
  ...deliveredOrder,
  problemReported: true,
  statusDetail: null,
  timeline: { ...deliveredOrder.timeline, releaseAt: null },
  problem: {
    description: 'A carta chegou com a quina amassada.',
    reportedAt: '2026-11-19T01:10:00Z',
  },
};

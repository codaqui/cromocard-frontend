import type { Agency, GeneratedLabel, SaleDetail, SaleListItem, SalesPage } from '../sales.types';

export const NOW = new Date('2026-11-19T13:48:00Z');

export function saleWith(overrides: Partial<SaleListItem> = {}): SaleListItem {
  return {
    id: 'sale-1',
    code: 88241,
    status: 'PAID',
    createdAt: '2026-11-19T13:48:00Z',
    itemsAmount: '1750.00',
    shipBy: '2026-11-21T12:48:00Z',
    trackingCode: null,
    trackingUrl: null,
    card: {
      name: 'Charizard VMAX Shiny',
      number: 'SV107',
      frontImageUrl: 'https://img/charizard.png',
      conditionName: 'Mint',
    },
    buyer: { displayName: 'Ana Beatriz L.', city: 'São Paulo', state: 'SP' },
    ...overrides,
  };
}

export function salesPageWith(
  items: SaleListItem[] = [saleWith()],
  meta: Partial<SalesPage['meta']> = {},
): SalesPage {
  return {
    items,
    meta: {
      page: 1,
      pageSize: 20,
      total: items.length,
      totalPages: 1,
      counts: { PAID: 3, SHIPPED: 5, DELIVERED: 38, CANCELED: 1 },
      summary: {
        awaitingShipment: 3,
        inTransit: 5,
        inTransitCarriers: ['Correios', 'Jadlog'],
        deliveredThisMonth: 38,
        deliveredThisWeek: 9,
        retainedAmount: '4280.00',
      },
      ...meta,
    },
  };
}

export function saleDetailWith(overrides: Partial<SaleDetail> = {}): SaleDetail {
  return {
    ...saleWith(),
    shippingMethod: 'Correios SEDEX',
    shippingAmount: '38.40',
    shippingAddress: {
      recipientName: 'Ana Beatriz Lima',
      street: 'Rua Augusta',
      number: '1200',
      complement: 'Apto 81',
      neighborhood: 'Consolação',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01304-001',
    },
    package: { lengthCm: 16, widthCm: 11, heightCm: 2, weightKg: 0.1, declaredValue: '1750.00' },
    sender: { street: 'Rua Augusta', number: '900', city: 'São Paulo', state: 'SP' },
    senderMissing: [],
    requiresAgency: false,
    platformFee: '87.50',
    netAmount: '1662.50',
    releaseDays: 7,
    ...overrides,
  };
}

export const agencies: Agency[] = [
  { id: '101', name: 'Jadlog São Paulo Centro', address: 'Rua das Flores, 120 - Centro' },
  { id: '102', name: 'Jadlog São Paulo Norte', address: 'Avenida Brasil, 4500 - Jardim' },
];

export const generatedLabel: GeneratedLabel = {
  trackingCode: 'AA123456789BR',
  trackingUrl: 'https://www.melhorrastreio.com.br/rastreio/AA123456789BR',
  shippingMethod: 'Correios SEDEX',
  shippedAt: '2026-11-19T14:00:00Z',
  postBy: '2026-11-21T12:48:00Z',
};

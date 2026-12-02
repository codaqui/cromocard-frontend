export type SaleStatus = 'PAID' | 'SHIPPED' | 'DELIVERED' | 'COMPLETED' | 'CANCELED';
export type SalesTab = 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELED';
export type SalesPeriod = 7 | 30 | 90;
export type SenderField = 'cpf' | 'phone' | 'address';

export type TabCounts = Record<SalesTab, number>;

export interface SaleListItem {
  id: string;
  code: number;
  status: SaleStatus;
  createdAt: string;
  itemsAmount: string;
  shipBy: string | null;
  trackingCode: string | null;
  trackingUrl: string | null;
  card: {
    name: string;
    number: string | null;
    frontImageUrl: string | null;
    conditionName: string | null;
  };
  buyer: { displayName: string; city: string; state: string };
}

export interface SalesSummary {
  awaitingShipment: number;
  inTransit: number;
  inTransitCarriers: string[];
  deliveredThisMonth: number;
  deliveredThisWeek: number;
  retainedAmount: string;
}

export interface SalesPage {
  items: SaleListItem[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    counts: TabCounts;
    summary: SalesSummary;
  };
}

export interface SalesQuery {
  tab: SalesTab;
  period: SalesPeriod;
  page: number;
}

export interface SaleDetail extends SaleListItem {
  shippingMethod: string;
  shippingAmount: string;
  shippingAddress: {
    recipientName: string;
    street: string;
    number: string;
    complement: string | null;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  package: {
    lengthCm: number;
    widthCm: number;
    heightCm: number;
    weightKg: number;
    declaredValue: string;
  };
  sender: { street: string; number: string; city: string; state: string } | null;
  senderMissing: SenderField[];
  requiresAgency: boolean;
  platformFee: string;
  netAmount: string;
  releaseDays: number;
}

export interface Agency {
  id: string;
  name: string;
  address: string;
}

export interface GeneratedLabel {
  trackingCode: string;
  trackingUrl: string;
  shippingMethod: string;
  shippedAt: string;
  postBy: string | null;
}

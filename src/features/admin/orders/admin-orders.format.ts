import { sellerHandleOf } from '@/features/marketplace';
import { toApiError } from '@/lib/api-error';

import {
  orderDetailTexts,
  releaseNowTexts,
  adminOrdersTexts as texts,
} from './admin-orders.labels';
import type { AdminOrderDetail, AdminOrderListItem, StatusDetail } from './admin-orders.types';

const TIME_ZONE = 'America/Sao_Paulo';
const STRIPE_ID_HEAD = 7;
const STRIPE_ID_TAIL = 3;

const dayMonthFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
});

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDayMonth = (iso: string) => dayMonthFormatter.format(new Date(iso));

export const formatTime = (iso: string) => timeFormatter.format(new Date(iso));

type DetailOf<K extends StatusDetail['kind']> = Extract<StatusDetail, { kind: K }>;

type DetailText = (detail: StatusDetail) => string;

const statusDetailTexts: { [K in StatusDetail['kind']]: (detail: DetailOf<K>) => string } = {
  RESERVED_UNTIL: ({ at }) => texts.reservedUntil(formatTime(at)),
  SHIP_BY: ({ at }) => texts.shipBy(formatDayMonth(at)),
  NO_LABEL_FOR: ({ days }) => texts.noLabelFor(days),
  SHIPPED_VIA: ({ service }) => service,
  RELEASES_ON: ({ at }) => texts.releasesOn(formatDayMonth(at)),
  TRANSFER_FAILED: () => texts.transferFailed,
  RELEASED_ON: ({ at }) => texts.releasedOn(formatDayMonth(at)),
  REFUNDED: () => texts.refunded,
};

export function statusDetailTextOf(detail: StatusDetail | null): string | null {
  if (!detail) return null;
  const textOf = statusDetailTexts[detail.kind] as DetailText;
  return textOf(detail);
}

export type OrderFlag = 'late' | 'releasePending' | 'problemReported';

const ORDER_FLAGS: readonly OrderFlag[] = ['late', 'releasePending', 'problemReported'];

export function flagsOf(order: Pick<AdminOrderListItem, OrderFlag>): OrderFlag[] {
  return ORDER_FLAGS.filter((flag) => order[flag]);
}

export const personHandleOf = sellerHandleOf;

export const soldByOf = (seller: AdminOrderListItem['seller']) =>
  texts.soldBy(sellerHandleOf(seller));

export function cardLineOf({ category, album, condition }: AdminOrderDetail['card']): string {
  return [category, album, condition].filter(Boolean).join(' • ');
}

const joined = (...parts: (string | null | false)[]) => parts.filter(Boolean).join(' • ');

const handleOf = ({ username }: { username: string | null }) => username && `@${username}`;

export const buyerLineOf = (buyer: AdminOrderDetail['buyer']) =>
  joined(orderDetailTexts.buyerRole, handleOf(buyer));

export const sellerLineOf = (seller: AdminOrderDetail['seller']) =>
  joined(
    orderDetailTexts.sellerRole,
    handleOf(seller),
    seller.stripeAccountReady && orderDetailTexts.stripeReady,
  );

export function shortStripeIdOf(id: string): string {
  if (id.length <= STRIPE_ID_HEAD + STRIPE_ID_TAIL + 1) return id;
  return `${id.slice(0, STRIPE_ID_HEAD)}…${id.slice(-STRIPE_ID_TAIL)}`;
}

const STRIPE_ACCOUNT_NOT_READY = 'STRIPE_ACCOUNT_NOT_READY';

export function actionErrorMessageOf(error: unknown): string | undefined {
  if (!error) return undefined;
  const apiError = toApiError(error);
  return apiError.code === STRIPE_ACCOUNT_NOT_READY
    ? releaseNowTexts.stripeNotReady
    : apiError.message;
}

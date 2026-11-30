import { addressLineOf, orderCodeOf } from './checkout.format';
import type { OrderStatus } from './checkout.types';
import { orderDetailTexts, statusSubtitleOf } from './orders.labels';
import type { OrderDetail } from './orders.types';

export { formatMoney, initialsOf, orderCodeOf } from './checkout.format';

const TIME_ZONE = 'America/Sao_Paulo';

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});

export function formatOrderDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatOrderDateTime(iso: string): string {
  const date = new Date(iso);
  return `${dateFormatter.format(date)} às ${timeFormatter.format(date)}`;
}

export function carrierOf(shippingMethod: string): string {
  return shippingMethod.trim().split(/\s+/)[0] ?? shippingMethod;
}

export function carrierPhraseOf(shippingMethod: string): string {
  const carrier = carrierOf(shippingMethod);
  return carrier === 'Correios' ? 'nos Correios' : `na ${carrier}`;
}

export function sellerHandleOf({ username, name }: { username: string | null; name: string }) {
  return username ? `@${username}` : name;
}

export function orderHeadlineOf({ code, createdAt }: Pick<OrderDetail, 'code' | 'createdAt'>) {
  return `Pedido ${orderCodeOf(code)} • ${formatOrderDate(createdAt)}`;
}

export function deliveryAddressOf({ buyerName, shippingAddress }: OrderDetail): string {
  return `${buyerName} • ${addressLineOf(shippingAddress)}`;
}

export function cardSubtitleOf({ albumName, number }: OrderDetail['card']): string {
  return [albumName, number && `Nº ${number}`].filter(Boolean).join(' • ');
}

export function sellerLocationOf({ city, state }: OrderDetail['seller']): string | null {
  return city && state ? `${city} - ${state}` : null;
}

const STATUSES_WITH_PENDING_PROBLEM: readonly OrderStatus[] = ['SHIPPED', 'DELIVERED'];

type StatusLineSource = Pick<OrderDetail, 'status' | 'cancelReason' | 'problemReportedAt'>;

function pendingProblemAtOf({ status, problemReportedAt }: StatusLineSource): string | null {
  return STATUSES_WITH_PENDING_PROBLEM.includes(status) ? problemReportedAt : null;
}

export function orderStatusLineOf(order: StatusLineSource): string {
  const reportedAt = pendingProblemAtOf(order);
  if (reportedAt) return orderDetailTexts.problemReported(formatOrderDateTime(reportedAt));
  return statusSubtitleOf(order.status, order.cancelReason);
}

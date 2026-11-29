import type { SaleDetail } from './sales.types';

export { formatMoney, orderCodeOf } from '../orders/checkout.format';

const TIME_ZONE = 'America/Sao_Paulo';
const HOUR_IN_MS = 60 * 60 * 1000;
const GRAMS_PER_KG = 1000;

const dayFormatter = new Intl.DateTimeFormat('pt-BR', {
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

export function formatDay(iso: string | Date): string {
  return dayFormatter.format(new Date(iso));
}

export function hoursLeftOf(shipBy: string, now: Date): number {
  return Math.max(0, Math.floor((new Date(shipBy).getTime() - now.getTime()) / HOUR_IN_MS));
}

export function saleDateOf(iso: string, now: Date): string {
  const date = new Date(iso);
  const day = formatDay(date);
  if (day === formatDay(now)) return `Hoje, ${timeFormatter.format(date)}`;
  if (day === formatDay(new Date(now.getTime() - 24 * HOUR_IN_MS))) {
    return `Ontem, ${timeFormatter.format(date)}`;
  }
  return day;
}

export function buyerInitialsOf(displayName: string): string {
  return displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('');
}

export function cardTitleOf({ name, number }: { name: string; number: string | null }): string {
  return number ? `${name} #${number}` : name;
}

export function dimensionsOf({ lengthCm, widthCm, heightCm }: SaleDetail['package']): string {
  return `${lengthCm} × ${widthCm} × ${heightCm} cm`;
}

export function weightOf({ weightKg }: SaleDetail['package']): string {
  return `${Math.round(weightKg * GRAMS_PER_KG)} g`;
}

export function senderAddressOf({
  street,
  number,
  city,
  state,
}: NonNullable<SaleDetail['sender']>) {
  return `${street}, ${number} - ${city} - ${state}`;
}

export function deliveryLinesOf(address: SaleDetail['shippingAddress']): [string, string] {
  const street = [`${address.street}, ${address.number}`, address.complement, address.neighborhood]
    .filter(Boolean)
    .join(' - ');
  return [street, `${address.city} - ${address.state} • CEP ${address.zipCode}`];
}

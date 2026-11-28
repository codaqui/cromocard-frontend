import { EMPTY_VALUE } from './collection.labels';

const priceFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

const variationFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

export function formatPrice(amount: string | null): string {
  return amount === null ? EMPTY_VALUE : priceFormatter.format(Number(amount));
}

export function formatPercent(value: number): string {
  return `${percentFormatter.format(value)}%`;
}

export function formatVariation(percent: number | null): string | null {
  return percent === null ? null : `${variationFormatter.format(percent)}%`;
}

export function formatMemberSince(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return `${monthFormatter.format(date)} de ${date.getUTCFullYear()}`;
}

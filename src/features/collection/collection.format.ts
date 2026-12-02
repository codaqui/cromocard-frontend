import { EMPTY_VALUE } from './collection.labels';

const wholePriceFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const centsPriceFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function priceFormatterOf(value: number): Intl.NumberFormat {
  return Number.isInteger(value) ? wholePriceFormatter : centsPriceFormatter;
}

const percentFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

const variationFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

export function formatPrice(amount: string | null): string {
  if (amount === null) return EMPTY_VALUE;
  const value = Number(amount);
  return priceFormatterOf(value).format(value);
}

export function formatPriceWithCents(amount: string): string {
  return centsPriceFormatter.format(Number(amount));
}

export function formatPercent(value: number): string {
  return `${percentFormatter.format(Math.floor(value))}%`;
}

export function formatVariation(percent: number | null): string | null {
  return percent === null ? null : `${variationFormatter.format(percent)}%`;
}

export function formatMemberSince(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return `${monthFormatter.format(date)} de ${date.getUTCFullYear()}`;
}

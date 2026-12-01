import type { Period, PeriodOption } from '@/components/PeriodFilter/PeriodFilter';

import type { SellerPeriod, SellerPeriodQuery } from './seller-metrics.types';

export const DEFAULT_SELLER_PERIOD: Period<SellerPeriod> = { preset: 'month' };

export const SELLER_PERIOD_OPTIONS: PeriodOption<SellerPeriod>[] = [
  { value: 'today', label: 'Hoje' },
  { value: '7d', label: 'Últimos 7 dias' },
  { value: 'month', label: 'Este Mês' },
  { value: '1y', label: '1 Ano' },
];

const BRASILIA_OFFSET = '-03:00';

export function periodQueryOf(period: Period<SellerPeriod>): SellerPeriodQuery {
  if ('preset' in period) return { period: period.preset };
  return {
    from: `${period.from}T00:00:00${BRASILIA_OFFSET}`,
    to: `${period.to}T23:59:59${BRASILIA_OFFSET}`,
  };
}

const dayMonthYear = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function rangeLabelOf({ from, to }: { from: string; to: string }, now = new Date()): string {
  const format = (date: Date) =>
    dayMonthYear
      .formatToParts(date)
      .map(({ type, value }) => (type === 'month' ? capitalized(value.replace('.', '')) : value))
      .join('')
      .replace(' de ', ' ')
      .replace(' de ', ', ');
  const end = format(new Date(to)) === format(now) ? 'Hoje' : format(new Date(to));
  return `Intervalo: ${format(new Date(from))} - ${end}`;
}

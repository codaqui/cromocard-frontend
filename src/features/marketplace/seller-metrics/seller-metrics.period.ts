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

const dayMonth = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC',
});

export function dayMonthOf(date: string): string {
  return dayMonth
    .format(new Date(`${date}T12:00:00Z`))
    .replace(' de ', ' ')
    .replace('.', '')
    .replace(/ \p{L}/u, (initial) => initial.toUpperCase());
}

export const todayKey = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);

const MAX_TICKS = 7;

export interface AxisTick {
  date: string;
  label: string;
  isToday: boolean;
}

export function axisTicksOf(dates: string[], today = todayKey()): AxisTick[] {
  const count = Math.min(MAX_TICKS, dates.length);
  const step = count > 1 ? (dates.length - 1) / (count - 1) : 0;
  const picked = new Set(Array.from({ length: count }, (_, index) => Math.round(index * step)));
  return dates
    .filter((_, index) => picked.has(index))
    .map((date) => {
      const isToday = date === today;
      return { date, isToday, label: isToday ? `Hoje (${dayMonthOf(date)})` : dayMonthOf(date) };
    });
}

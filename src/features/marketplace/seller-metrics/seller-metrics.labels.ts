import type { SelectOption } from '@/components/Select/Select';

import type { TopCardsMeta } from './seller-metrics.types';

export const TOP_CARDS_TEXT = {
  title: 'Cartas mais vendidas',
  description: 'As cartas que mais venderam no período.',
  sortLabel: 'Ordenar por:',
  loading: 'Carregando as cartas mais vendidas…',
  error: 'Não foi possível carregar as cartas mais vendidas',
} as const;

export const topCardsSortOptions: SelectOption[] = [
  { value: 'revenue', label: 'Volume Total (R$)' },
  { value: 'units', label: 'Unidades vendidas' },
];

export const SALES_TEXT = {
  totalEyebrow: 'Volume financeiro',
  totalTitle: 'Total de Vendas',
  releasedEyebrow: 'Liquidação',
  releasedTitle: 'Liberado no mês',
  chartTitle: 'Vendas e faturamento por dia',
  chartDescription: 'Vendas concluídas no período.',
  revenueMode: 'Faturamento (R$)',
  unitsMode: 'Unidades Vendidas',
  bestDay: 'Melhor Dia do Mês',
  today: 'Vendas Realizadas Hoje',
  bestDayBalloon: 'Melhor dia',
  firstSale: 'Nenhuma venda no período. Crie seu primeiro anúncio para começar a vender.',
  noSalesInPeriod: 'Nenhuma venda no período.',
  loading: 'Carregando as suas vendas…',
  error: 'Não foi possível carregar as suas vendas',
} as const;

export const salesCountLabel = (count: number) =>
  count === 1 ? '1 venda concluída' : `${count} vendas concluídas`;

export const pendingLabel = (amount: string) => `A liberar: ${amount}`;

export function variationLabel(percent: number): string {
  const sign = percent > 0 ? '+' : '';
  return `${sign}${percent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

export const bestDayLabel = (weekday: string, revenue: string) => `${weekday} (${revenue})`;

export const balloonValueLabel = (revenue: string, units: number) => `${revenue} • ${units} un.`;

export const unitsAndRevenueLabel = (units: number, revenue: string) =>
  `${units} ${units === 1 ? 'unidade' : 'unidades'} (${revenue})`;

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' });

export function weekdayOf(date: string): string {
  const name = weekday.format(new Date(`${date}T12:00:00Z`)).replace('-feira', '');
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const NEVER_SOLD = 'Nenhuma carta vendida ainda.';
const NO_SALES_IN_PERIOD = 'Não há dados suficientes para formar o ranking no período escolhido';

export function topCardsEmptyMessage({ hasSalesEver }: Pick<TopCardsMeta, 'hasSalesEver'>): string {
  return hasSalesEver ? NO_SALES_IN_PERIOD : NEVER_SOLD;
}

export function unitsSoldLabel(units: number): string {
  return units === 1 ? '1 vendida' : `${units} vendidas`;
}

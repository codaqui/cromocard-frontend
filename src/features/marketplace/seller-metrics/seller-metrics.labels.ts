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

const NEVER_SOLD = 'Nenhuma carta vendida ainda.';
const NO_SALES_IN_PERIOD = 'Não há dados suficientes para formar o ranking no período escolhido';

export function topCardsEmptyMessage({ hasSalesEver }: Pick<TopCardsMeta, 'hasSalesEver'>): string {
  return hasSalesEver ? NO_SALES_IN_PERIOD : NEVER_SOLD;
}

export function unitsSoldLabel(units: number): string {
  return units === 1 ? '1 vendida' : `${units} vendidas`;
}

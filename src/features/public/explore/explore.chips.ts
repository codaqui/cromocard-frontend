import { formatReais } from '@/utils/formatReais';

import type { ExploreFilters, FilterOption } from './explore.types';

export type ChipKey = 'q' | 'categoryId' | 'conditionId' | 'price' | 'seller';

export interface ExploreChip {
  key: ChipKey;
  label: string;
}

export interface ChipOptions {
  categories: FilterOption[];
  conditions: FilterOption[];
}

const nameOf = (options: FilterOption[], id?: string) =>
  options.find((option) => option.id === id)?.name;

export function priceRangeLabel({ minPrice, maxPrice }: ExploreFilters): string | undefined {
  const min = minPrice && formatReais(minPrice);
  const max = maxPrice && formatReais(maxPrice);
  if (min && max) return `${min} – ${max}`;
  if (min) return `A partir de ${min}`;
  return max ? `Até ${max}` : undefined;
}

export function chipsOf(filters: ExploreFilters, options: ChipOptions): ExploreChip[] {
  const labels: Record<ChipKey, string | undefined> = {
    q: filters.q,
    categoryId: nameOf(options.categories, filters.categoryId),
    conditionId: nameOf(options.conditions, filters.conditionId),
    price: priceRangeLabel(filters),
    seller: filters.sellerId && filters.sellerName ? `Vendedor: ${filters.sellerName}` : undefined,
  };
  return (Object.keys(labels) as ChipKey[]).flatMap((key) => {
    const label = labels[key];
    return label ? [{ key, label }] : [];
  });
}

export function withoutChip(filters: ExploreFilters, key: ChipKey): ExploreFilters {
  if (key === 'price') return { ...filters, minPrice: undefined, maxPrice: undefined };
  if (key === 'seller') return { ...filters, sellerId: undefined, sellerName: undefined };
  return { ...filters, [key]: undefined };
}

export function clearedFilters({ sort }: ExploreFilters): ExploreFilters {
  return { sort };
}

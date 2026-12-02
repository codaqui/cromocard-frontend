import type { ExploreFilters, ExploreSort } from './explore.types';

const SORT_PARAMS: Record<ExploreSort, string> = {
  '-createdAt': 'recentes',
  price: 'menor-preco',
  '-price': 'maior-preco',
};

const FILTER_PARAMS = {
  q: 'busca',
  categoryId: 'categoria',
  conditionId: 'condicao',
  minPrice: 'precoMin',
  maxPrice: 'precoMax',
  sellerId: 'vendedorId',
  sellerName: 'vendedor',
} as const satisfies Record<keyof Omit<ExploreFilters, 'sort'>, string>;

type FilterKey = keyof typeof FILTER_PARAMS;

const filterKeys = Object.keys(FILTER_PARAMS) as FilterKey[];

function sortOf(param: string | null): ExploreSort {
  const match = Object.entries(SORT_PARAMS).find(([, value]) => value === param);
  return (match?.[0] as ExploreSort | undefined) ?? '-createdAt';
}

export const MIN_SEARCH_LENGTH = 2;

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const isPrice = (value: string) => /^\d+(\.\d{1,2})?$/.test(value);

function isValid(key: FilterKey, value: string): boolean {
  if (key === 'minPrice' || key === 'maxPrice') return isPrice(value);
  if (key === 'q') return value.trim().length >= MIN_SEARCH_LENGTH;
  if (key === 'categoryId' || key === 'conditionId' || key === 'sellerId') return isUuid(value);
  return value.trim().length > 0;
}

export function filtersFromSearchParams(params: URLSearchParams): ExploreFilters {
  const entries = filterKeys.flatMap((key) => {
    const value = params.get(FILTER_PARAMS[key]);
    return value !== null && isValid(key, value) ? [[key, value] as const] : [];
  });
  return { ...Object.fromEntries(entries), sort: sortOf(params.get('ordem')) };
}

export function searchParamsFromFilters(filters: ExploreFilters): URLSearchParams {
  const entries = filterKeys.flatMap((key) => {
    const value = filters[key];
    return value ? [[FILTER_PARAMS[key], value]] : [];
  });
  const sort = filters.sort === '-createdAt' ? [] : [['ordem', SORT_PARAMS[filters.sort]]];
  return new URLSearchParams([...entries, ...sort]);
}

export function hasActiveFilters(filters: ExploreFilters): boolean {
  return filterKeys.some((key) => Boolean(filters[key]));
}

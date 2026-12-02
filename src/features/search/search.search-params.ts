import { SEARCH_TABS, type CatalogFilters, type SearchTab } from './search.types';

export const MIN_TERM_LENGTH = 2;
export const MAX_TERM_LENGTH = 100;

export const isSearchTerm = (term: string) => {
  const length = term.trim().length;
  return length >= MIN_TERM_LENGTH && length <= MAX_TERM_LENGTH;
};

const FILTER_PARAMS = {
  albumId: 'colecao',
  categoryId: 'categoria',
  rarityId: 'raridade',
  languageId: 'idioma',
} as const satisfies Record<keyof Omit<CatalogFilters, 'q'>, string>;

type FilterKey = keyof typeof FILTER_PARAMS;

const filterKeys = Object.keys(FILTER_PARAMS) as FilterKey[];

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const isTab = (value: string | null): value is SearchTab =>
  SEARCH_TABS.some((tab) => tab === value);

export interface SearchState {
  term: string;
  tab: SearchTab;
  filters: CatalogFilters;
}

function filtersOf(params: URLSearchParams, term: string): CatalogFilters {
  const entries = filterKeys.flatMap((key) => {
    const value = params.get(FILTER_PARAMS[key]);
    return value !== null && isUuid(value) ? [[key, value] as const] : [];
  });
  return { ...(isSearchTerm(term) ? { q: term } : {}), ...Object.fromEntries(entries) };
}

export function searchStateFrom(params: URLSearchParams): SearchState {
  const term = (params.get('q') ?? '').trim();
  const tab = params.get('tipo');
  return { term, tab: isTab(tab) ? tab : 'tudo', filters: filtersOf(params, term) };
}

export function searchParamsFrom({ term, tab, filters }: SearchState): URLSearchParams {
  const params = new URLSearchParams({ q: term, tipo: tab });
  if (tab !== 'cartas') return params;
  filterKeys.forEach((key) => {
    const value = filters[key];
    if (value) params.set(FILTER_PARAMS[key], value);
  });
  return params;
}

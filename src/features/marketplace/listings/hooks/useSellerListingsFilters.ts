import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { useDebounce } from '@/hooks/useDebounce';

import { SELLER_LISTINGS_PAGE_SIZE } from '../listings.queries';
import type {
  SellerListingSort,
  SellerListingsParams,
  SellerListingsTabId,
} from '../listings.types';

const SEARCH_DELAY_IN_MS = 400;
export const TAB_PARAM = 'aba';

const tabBySlug: Record<string, SellerListingsTabId> = {
  ativos: 'ACTIVE',
  pausados: 'PAUSED',
  esgotados: 'SOLD_OUT',
};

const slugByTab: Record<SellerListingsTabId, string | null> = {
  ALL: null,
  ACTIVE: 'ativos',
  PAUSED: 'pausados',
  SOLD_OUT: 'esgotados',
};

export function sellerListingsTabPath(path: string, tab: SellerListingsTabId): string {
  const slug = slugByTab[tab];
  return slug ? `${path}?${TAB_PARAM}=${slug}` : path;
}

function useTabParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = tabBySlug[searchParams.get(TAB_PARAM) ?? ''] ?? 'ALL';
  const changeTab = (next: SellerListingsTabId) => {
    const slug = slugByTab[next];
    setSearchParams(slug ? { [TAB_PARAM]: slug } : {}, { replace: true });
  };
  return [tab, changeTab] as const;
}

interface ParamsInput {
  tab: SellerListingsTabId;
  q: string;
  sort: SellerListingSort;
  page: number;
}

function toParams({ tab, q, sort, page }: ParamsInput): SellerListingsParams {
  return {
    ...(tab !== 'ALL' && { status: tab }),
    ...(q && { q }),
    sort,
    page,
    pageSize: SELLER_LISTINGS_PAGE_SIZE,
  };
}

const withPageReset =
  <T>(change: (value: T) => void, setPage: (page: number) => void) =>
  (value: T) => {
    change(value);
    setPage(1);
  };

export function useSellerListingsFilters() {
  const [tab, setTab] = useTabParam();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SellerListingSort>('-createdAt');
  const [page, setPage] = useState(1);
  const q = useDebounce(search.trim(), SEARCH_DELAY_IN_MS);
  return {
    tab,
    search,
    sort,
    params: toParams({ tab, q, sort, page }),
    changeTab: withPageReset(setTab, setPage),
    changeSearch: withPageReset(setSearch, setPage),
    changeSort: withPageReset(setSort, setPage),
    changePage: setPage,
  };
}

export type SellerListingsFilters = ReturnType<typeof useSellerListingsFilters>;

import { useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';

import { useAdminOrders, useAdminOrdersSummary } from '../admin-orders.queries';
import type { AdminOrderPeriod, AdminOrderTab, OrderNotice } from '../admin-orders.types';

const SEARCH_DELAY_IN_MS = 400;
const DEFAULT_TAB: AdminOrderTab = 'ALL';
const DEFAULT_PERIOD: AdminOrderPeriod = '30';

function useSearchQuery(search: string) {
  const term = search.trim();
  const debounced = useDebounce(term, SEARCH_DELAY_IN_MS);
  return term === '' ? '' : debounced;
}

function usePageOf(filtersKey: string) {
  const [state, setState] = useState({ filtersKey, page: 1 });
  const page = state.filtersKey === filtersKey ? state.page : 1;
  return { page, setPage: (next: number) => setState({ filtersKey, page: next }) };
}

function useOrderFilters() {
  const [tab, selectTab] = useState<AdminOrderTab>(DEFAULT_TAB);
  const [period, selectPeriod] = useState<AdminOrderPeriod>(DEFAULT_PERIOD);
  const [search, changeSearch] = useState('');
  const q = useSearchQuery(search);
  const { page, setPage } = usePageOf(JSON.stringify([tab, period, q]));
  const clearFilters = () => {
    selectTab(DEFAULT_TAB);
    selectPeriod(DEFAULT_PERIOD);
    changeSearch('');
    setPage(1);
  };
  return {
    filters: { tab, period, q, page },
    search,
    selectTab,
    selectPeriod,
    changeSearch,
    setPage,
    clearFilters,
  };
}

function useOrderSelection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return { selectedId, openOrder: setSelectedId, closeOrder: () => setSelectedId(null) };
}

function useOrderNotice() {
  const [notice, setNotice] = useState<OrderNotice | null>(null);
  return { notice, notify: setNotice, dismissNotice: () => setNotice(null) };
}

export function useAdminOrdersPage() {
  const filters = useOrderFilters();
  const query = useAdminOrders(filters.filters);
  const summary = useAdminOrdersSummary();
  const selection = useOrderSelection();
  const notice = useOrderNotice();
  const finishAction = (next: OrderNotice) => {
    selection.closeOrder();
    notice.notify(next);
  };
  return { ...filters, query, summary, ...selection, ...notice, finishAction };
}

export type AdminOrdersPageState = ReturnType<typeof useAdminOrdersPage>;

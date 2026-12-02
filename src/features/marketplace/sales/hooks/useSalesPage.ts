import { useState } from 'react';

import { useSales } from '../sales.queries';
import type { SaleListItem, SalesPeriod, SalesTab } from '../sales.types';

export type LabelMode = 'generate' | 'details';

export interface SelectedSale {
  sale: SaleListItem;
  mode: LabelMode;
}

function useLabelSelection() {
  const [selected, setSelected] = useState<SelectedSale | null>(null);
  return {
    selected,
    openLabel: (sale: SaleListItem) => setSelected({ sale, mode: 'generate' }),
    openDetails: (sale: SaleListItem) => setSelected({ sale, mode: 'details' }),
    closeLabel: () => setSelected(null),
  };
}

export function useSalesPage() {
  const [tab, setTab] = useState<SalesTab>('PAID');
  const [period, setPeriod] = useState<SalesPeriod>(30);
  const [page, setPage] = useState(1);
  const query = useSales({ tab, period, page });

  const selectTab = (next: SalesTab) => {
    setTab(next);
    setPage(1);
  };
  const selectPeriod = (next: SalesPeriod) => {
    setPeriod(next);
    setPage(1);
  };

  return { tab, period, selectTab, selectPeriod, setPage, query, ...useLabelSelection() };
}

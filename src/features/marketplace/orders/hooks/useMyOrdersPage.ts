import { useState } from 'react';

import { useMyOrders } from '../orders.queries';
import type { OrderTab } from '../orders.types';

export function useMyOrdersPage() {
  const [tab, setTab] = useState<OrderTab>('ALL');
  const [page, setPage] = useState(1);
  const query = useMyOrders({ status: tab === 'ALL' ? undefined : tab, page });

  const selectTab = (next: OrderTab) => {
    setTab(next);
    setPage(1);
  };

  return { tab, selectTab, page, setPage, query };
}

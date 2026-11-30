import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Pagination } from '@/components/Pagination/Pagination';

import { OrdersTable } from '../../components/OrdersTable/OrdersTable';
import { OrderStatusTabs } from '../../components/OrderStatusTabs/OrderStatusTabs';
import { useMyOrdersPage } from '../../hooks/useMyOrdersPage';
import { myOrdersTexts as texts } from '../../orders.labels';
import type { OrdersPage } from '../../orders.types';
import styles from './MyOrdersPage.module.css';

type PageState = ReturnType<typeof useMyOrdersPage>;

function OrdersHeader() {
  return (
    <header className={styles.header}>
      <p className={styles.eyebrow}>{texts.eyebrow}</p>
      <h1 className={styles.title}>{texts.title}</h1>
      <p className={styles.intro}>{texts.intro}</p>
    </header>
  );
}

function OrdersContent({ data, state }: { data: OrdersPage; state: PageState }) {
  if (data.meta.counts.ALL === 0) return <EmptyState title={texts.empty} />;
  if (data.items.length === 0) return <EmptyState title={texts.emptyTab} />;
  const { page, pageSize, total, totalPages } = data.meta;
  return (
    <>
      <OrdersTable orders={data.items} />
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          itemLabel={texts.itemLabel}
          onPageChange={state.setPage}
        />
      )}
    </>
  );
}

function OrdersBody({ state }: { state: PageState }) {
  const { data, isPending, isError } = state.query;
  if (isPending) return <LoadingState message={texts.loading} />;
  if (isError) return <ErrorState message={texts.error} />;
  return (
    <>
      <OrderStatusTabs active={state.tab} counts={data.meta.counts} onChange={state.selectTab} />
      <OrdersContent data={data} state={state} />
    </>
  );
}

export function MyOrdersPage() {
  const state = useMyOrdersPage();
  return (
    <div className={styles.page}>
      <OrdersHeader />
      <OrdersBody state={state} />
    </div>
  );
}

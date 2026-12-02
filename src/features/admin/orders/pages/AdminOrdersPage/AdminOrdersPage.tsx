import { useId } from 'react';

import { Button } from '@/components/Button/Button';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Pagination } from '@/components/Pagination/Pagination';
import { Toast } from '@/components/Toast/Toast';

import { adminOrdersTexts as texts } from '../../admin-orders.labels';
import { AdminOrdersTable } from '../../components/AdminOrdersTable/AdminOrdersTable';
import { OrderDetailDrawer } from '../../components/OrderDetailDrawer/OrderDetailDrawer';
import { OrdersFilters } from '../../components/OrdersFilters/OrdersFilters';
import { OrdersSummaryCards } from '../../components/OrdersSummaryCards/OrdersSummaryCards';
import { OrdersTabs } from '../../components/OrdersTabs/OrdersTabs';
import { type AdminOrdersPageState, useAdminOrdersPage } from '../../hooks/useAdminOrdersPage';
import styles from './AdminOrdersPage.module.css';

function OrdersHeader() {
  return (
    <header className={styles.header}>
      <p className={styles.eyebrow}>{texts.eyebrow}</p>
      <h1 className={styles.title}>{texts.title}</h1>
      <p className={styles.intro}>{texts.intro}</p>
    </header>
  );
}

interface RetryErrorProps {
  title: string;
  message: string;
  onRetry: () => void;
}

function RetryError({ title, message, onRetry }: RetryErrorProps) {
  return (
    <div className={styles.error}>
      <ErrorState title={title} message={message} />
      <Button variant="secondary" onClick={onRetry}>
        {texts.retry}
      </Button>
    </div>
  );
}

function OrdersSummary({ summary }: Pick<AdminOrdersPageState, 'summary'>) {
  if (!summary.isError) return <OrdersSummaryCards summary={summary.data} />;
  return (
    <RetryError
      title={texts.summaryError}
      message={summary.error.message}
      onRetry={() => void summary.refetch()}
    />
  );
}

function NoOrders({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState className={styles.empty} title={texts.empty} message={texts.emptyMessage}>
      <Button variant="secondary" onClick={onClear}>
        {texts.clearFilters}
      </Button>
    </EmptyState>
  );
}

function OrdersResults({ state }: { state: AdminOrdersPageState }) {
  const { query } = state;
  if (query.isPending) return <LoadingState message={texts.loading} />;
  if (query.isError) {
    const retry = () => void query.refetch();
    return <RetryError title={texts.error} message={query.error.message} onRetry={retry} />;
  }
  if (query.data.data.length === 0) return <NoOrders onClear={state.clearFilters} />;
  const { meta } = query.data;
  return (
    <>
      <AdminOrdersTable orders={query.data.data} onView={state.openOrder} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        pageSize={meta.pageSize}
        itemLabel={texts.itemLabel}
        onPageChange={state.setPage}
      />
    </>
  );
}

function OrdersPanel({ state }: { state: AdminOrdersPageState }) {
  const titleId = useId();
  const page = state.query.data;
  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <header className={styles.panelHeader}>
        <h2 id={titleId} className={styles.panelTitle}>
          {texts.panelTitle}
        </h2>
        {page && (
          <span className={styles.count}>
            {texts.countBadge(page.data.length, page.meta.total)}
          </span>
        )}
      </header>
      <OrdersResults state={state} />
    </section>
  );
}

function OrderOverlays({ state }: { state: AdminOrdersPageState }) {
  return (
    <>
      {state.selectedId && (
        <OrderDetailDrawer
          orderId={state.selectedId}
          onClose={state.closeOrder}
          onDone={state.finishAction}
        />
      )}
      <Toast
        message={state.notice?.message ?? null}
        detail={state.notice?.detail}
        tone="success"
        placement="top"
        onDismiss={state.dismissNotice}
      />
    </>
  );
}

export function AdminOrdersPage() {
  const state = useAdminOrdersPage();
  return (
    <section className={styles.page}>
      <OrdersHeader />
      <OrdersSummary summary={state.summary} />
      <OrdersFilters
        search={state.search}
        period={state.filters.period}
        onSearchChange={state.changeSearch}
        onPeriodChange={state.selectPeriod}
      />
      <OrdersTabs
        active={state.filters.tab}
        counts={state.query.data?.meta.counts}
        onChange={state.selectTab}
      />
      <OrdersPanel state={state} />
      <OrderOverlays state={state} />
    </section>
  );
}

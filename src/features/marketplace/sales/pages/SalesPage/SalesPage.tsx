import { useId } from 'react';

import { Button } from '@/components/Button/Button';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Pagination } from '@/components/Pagination/Pagination';

import {
  CreateListingTrigger,
  NOT_READY_REASON,
  useCanPublishListing,
  useStripeOnboarding,
} from '@/features/marketplace';
import { GenerateLabelModal } from '../../components/GenerateLabelModal/GenerateLabelModal';
import { SalesSummaryCards } from '../../components/SalesSummaryCards/SalesSummaryCards';
import { SalesTable } from '../../components/SalesTable/SalesTable';
import { SalesTabs } from '../../components/SalesTabs/SalesTabs';
import { useSalesPage } from '../../hooks/useSalesPage';
import { salesTexts as texts } from '../../sales.labels';
import type { SalesPage as SalesPageData } from '../../sales.types';
import styles from './SalesPage.module.css';

type PageState = ReturnType<typeof useSalesPage>;

const goTo = (url: string) => window.location.assign(url);

function SalesHeader({ pending }: { pending?: number }) {
  return (
    <header className={styles.header}>
      <p className={styles.eyebrow}>
        <span className={styles.role}>{texts.eyebrow}</span>
        {pending !== undefined && (
          <span className={styles.pending}>{texts.pendingBadge(pending)}</span>
        )}
      </p>
      <h1 className={styles.title}>{texts.title}</h1>
      <p className={styles.intro}>{texts.intro}</p>
    </header>
  );
}

function NoSales() {
  const canPublish = useCanPublishListing();
  const onboarding = useStripeOnboarding(goTo);
  const reasonId = useId();
  return (
    <EmptyState title={texts.empty}>
      <CreateListingTrigger
        label={texts.createListing}
        icon="add"
        canPublish={canPublish}
        notReadyReason={NOT_READY_REASON}
        reasonId={reasonId}
        onConnectAccount={() => onboarding.mutate()}
      />
      {!canPublish && (
        <p id={reasonId} className={styles.reason}>
          {NOT_READY_REASON}
        </p>
      )}
    </EmptyState>
  );
}

function SalesList({ data, state }: { data: SalesPageData; state: PageState }) {
  if (data.items.length === 0) return <EmptyState title={texts.emptyTab(state.period)} />;
  const { page, pageSize, total, totalPages } = data.meta;
  return (
    <>
      <SalesTable
        sales={data.items}
        now={new Date()}
        onGenerate={state.openLabel}
        onDetails={state.openDetails}
      />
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

function SalesPanel({ data, state }: { data: SalesPageData; state: PageState }) {
  return (
    <section className={styles.panel} aria-label={texts.tableLabel}>
      <SalesTabs
        active={state.tab}
        counts={data.meta.counts}
        period={state.period}
        onTabChange={state.selectTab}
        onPeriodChange={state.selectPeriod}
      />
      <SalesList data={data} state={state} />
    </section>
  );
}

function hasNoSales({ meta }: SalesPageData): boolean {
  const { awaitingShipment, inTransit, deliveredThisMonth } = meta.summary;
  const listed = Object.values(meta.counts).some((count) => count > 0);
  return !listed && awaitingShipment + inTransit + deliveredThisMonth === 0;
}

function SalesBody({ state }: { state: PageState }) {
  const { data, isPending, isError, refetch } = state.query;
  if (isPending) return <LoadingState message={texts.loading} />;
  if (isError) {
    return (
      <div className={styles.error}>
        <ErrorState message={texts.error} />
        <Button variant="secondary" onClick={() => void refetch()}>
          {texts.retry}
        </Button>
      </div>
    );
  }
  if (hasNoSales(data)) return <NoSales />;
  return (
    <>
      <SalesSummaryCards summary={data.meta.summary} />
      <SalesPanel data={data} state={state} />
    </>
  );
}

export function SalesPage() {
  const state = useSalesPage();
  return (
    <div className={styles.page}>
      <SalesHeader pending={state.query.data?.meta.summary.awaitingShipment} />
      <SalesBody state={state} />
      {state.selected && (
        <GenerateLabelModal
          sale={state.selected.sale}
          mode={state.selected.mode}
          onClose={state.closeLabel}
        />
      )}
    </div>
  );
}

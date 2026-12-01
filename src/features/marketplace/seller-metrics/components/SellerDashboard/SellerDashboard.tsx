import { type ReactNode, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { type Period, PeriodFilter } from '@/components/PeriodFilter/PeriodFilter';

import { SALES_TEXT } from '../../seller-metrics.labels';
import {
  DEFAULT_SELLER_PERIOD,
  periodQueryOf,
  rangeLabelOf,
  SELLER_PERIOD_OPTIONS,
} from '../../seller-metrics.period';
import { useSalesSummary } from '../../seller-metrics.queries';
import type { SellerPeriod, SellerPeriodQuery } from '../../seller-metrics.types';
import { SalesChart, type SalesEmptyState } from '../SalesChart/SalesChart';
import { SalesSummaryCards } from '../SalesSummaryCards/SalesSummaryCards';
import { TopCardsTable } from '../TopCardsTable/TopCardsTable';
import styles from './SellerDashboard.module.css';

export interface SellerDashboardProps {
  inventory?: ReactNode;
  empty: SalesEmptyState;
}

interface SalesContentProps extends SellerDashboardProps {
  query: SellerPeriodQuery;
}

function SalesContent({ query, inventory, empty }: SalesContentProps) {
  const summary = useSalesSummary(query);
  if (summary.isPending) return <LoadingState message={SALES_TEXT.loading} />;
  if (summary.isError) {
    return (
      <div className={styles.error}>
        <ErrorState title={SALES_TEXT.error} />
        <Button variant="secondary" onClick={() => void summary.refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  }
  return (
    <>
      <SalesSummaryCards summary={summary.data} inventory={inventory} />
      <SalesChart summary={summary.data} empty={empty} />
    </>
  );
}

function RangeFilter({
  period,
  onChange,
}: {
  period: Period<SellerPeriod>;
  onChange: (period: Period<SellerPeriod>) => void;
}) {
  const summary = useSalesSummary(periodQueryOf(period));
  return (
    <div className={styles.filter}>
      <PeriodFilter
        value={period}
        onChange={onChange}
        options={SELLER_PERIOD_OPTIONS}
        summary={summary.data && rangeLabelOf(summary.data.range)}
        size="sm"
      />
    </div>
  );
}

export function SellerDashboard(props: SellerDashboardProps) {
  const [period, setPeriod] = useState<Period<SellerPeriod>>(DEFAULT_SELLER_PERIOD);
  const query = periodQueryOf(period);

  return (
    <>
      <RangeFilter period={period} onChange={setPeriod} />
      <SalesContent query={query} {...props} />
      <TopCardsTable query={query} />
    </>
  );
}

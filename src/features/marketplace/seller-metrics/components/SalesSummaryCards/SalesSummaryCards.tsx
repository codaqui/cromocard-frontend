import type { ReactNode } from 'react';

import { formatReaisWithCents } from '@/utils/formatReais';

import { SALES_TEXT, salesCountLabel, variationLabel } from '../../seller-metrics.labels';
import type { SalesSummary } from '../../seller-metrics.types';
import { MetricCard, type MetricTrend } from '../MetricCard/MetricCard';
import styles from './SalesSummaryCards.module.css';

const trendOf = (percent: number | null): MetricTrend | undefined =>
  percent === null
    ? undefined
    : { label: variationLabel(percent), direction: percent < 0 ? 'down' : 'up' };

function PendingHint({ amount }: { amount: string }) {
  return (
    <span>
      {SALES_TEXT.pending} <strong>{formatReaisWithCents(amount)}</strong>
    </span>
  );
}

interface SalesSummaryCardsProps {
  summary: Pick<SalesSummary, 'sales' | 'payouts'>;
  inventory?: ReactNode;
}

export function SalesSummaryCards({
  summary: { sales, payouts },
  inventory,
}: SalesSummaryCardsProps) {
  return (
    <div className={styles.cards}>
      <MetricCard
        eyebrow={SALES_TEXT.totalEyebrow}
        title={SALES_TEXT.totalTitle}
        icon="receiptLong"
        value={formatReaisWithCents(sales.revenue)}
        trend={trendOf(sales.variationPercent)}
        hint={salesCountLabel(sales.count)}
      />
      <MetricCard
        eyebrow={SALES_TEXT.releasedEyebrow}
        title={SALES_TEXT.releasedTitle}
        icon="accountBalance"
        value={formatReaisWithCents(payouts.released)}
        hint={<PendingHint amount={payouts.pending} />}
      />
      {inventory}
    </div>
  );
}

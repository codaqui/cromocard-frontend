import type { ReactNode } from 'react';

import { formatReaisWithCents } from '@/utils/formatReais';

import {
  pendingLabel,
  SALES_TEXT,
  salesCountLabel,
  variationLabel,
} from '../../seller-metrics.labels';
import type { SalesSummary } from '../../seller-metrics.types';
import { MetricCard } from '../MetricCard/MetricCard';
import styles from './SalesSummaryCards.module.css';

const variationOf = (percent: number | null) =>
  percent === null ? undefined : variationLabel(percent);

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
        trend={variationOf(sales.variationPercent)}
        hint={salesCountLabel(sales.count)}
      />
      <MetricCard
        eyebrow={SALES_TEXT.releasedEyebrow}
        title={SALES_TEXT.releasedTitle}
        icon="accountBalance"
        value={formatReaisWithCents(payouts.released)}
        hint={pendingLabel(formatReaisWithCents(payouts.pending))}
      />
      {inventory}
    </div>
  );
}

import { useId } from 'react';

import { cn } from '@/utils/cn';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { formatReaisWithCents } from '@/utils/formatReais';

import { adminOrdersTexts as texts } from '../../admin-orders.labels';
import type { AdminOrdersSummary } from '../../admin-orders.types';
import styles from './OrdersSummaryCards.module.css';

type TotalTone = 'custody' | 'neutral' | 'released' | 'pending';

interface TotalProps {
  label: string;
  value: string;
  hint: string;
  tone: TotalTone;
}

function Total({ label, value, hint, tone }: TotalProps) {
  const labelId = useId();
  return (
    <section className={styles.total} aria-labelledby={labelId}>
      <h2 id={labelId} className={styles.label}>
        {label}
      </h2>
      <p className={cn(styles.value, styles[tone])}>{value}</p>
      <p className={styles.hint}>{hint}</p>
    </section>
  );
}

interface AmountTotal {
  label: string;
  tone: TotalTone;
  pick: (summary: AdminOrdersSummary) => { amount: string; orders: number };
  writeHint: (count: number) => string;
}

const amountTotals: AmountTotal[] = [
  {
    label: texts.custody,
    tone: 'custody',
    pick: (summary) => summary.custody,
    writeHint: texts.custodyHint,
  },
  {
    label: texts.toRelease,
    tone: 'neutral',
    pick: (summary) => summary.toReleaseIn7Days,
    writeHint: texts.toReleaseHint,
  },
  {
    label: texts.released,
    tone: 'released',
    pick: (summary) => summary.releasedThisMonth,
    writeHint: texts.releasedHint,
  },
];

function amountTotalOf({ pick, writeHint, ...total }: AmountTotal, summary?: AdminOrdersSummary) {
  const source = summary && pick(summary);
  return {
    ...total,
    value: source ? formatReaisWithCents(source.amount) : EMPTY_VALUE,
    hint: source ? writeHint(source.orders) : EMPTY_VALUE,
  };
}

function pendingTotalOf(summary?: AdminOrdersSummary): TotalProps {
  const pending = summary?.pendingTransfers.orders;
  return {
    label: texts.pendingTransfers,
    value: pending === undefined ? EMPTY_VALUE : String(pending),
    hint: texts.pendingTransfersHint,
    tone: 'pending',
  };
}

function totalsOf(summary?: AdminOrdersSummary): TotalProps[] {
  return [...amountTotals.map((total) => amountTotalOf(total, summary)), pendingTotalOf(summary)];
}

export function OrdersSummaryCards({ summary }: { summary?: AdminOrdersSummary }) {
  return (
    <div className={styles.totals} role="group" aria-label={texts.summaryLabel}>
      {totalsOf(summary).map((total) => (
        <Total key={total.label} {...total} />
      ))}
    </div>
  );
}

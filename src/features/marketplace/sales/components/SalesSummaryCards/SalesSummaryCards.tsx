import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import { salesTexts } from '../../sales.labels';
import type { SalesSummary } from '../../sales.types';
import styles from './SalesSummaryCards.module.css';

const texts = salesTexts.cards;

interface SummaryCardProps {
  label: string;
  value: string | number;
  chip?: string;
  tone?: 'warning' | 'info' | 'positive';
  hint?: string;
}

function SummaryCard({ label, value, chip, tone, hint }: SummaryCardProps) {
  return (
    <section className={styles.card} aria-label={label}>
      <h2 className={styles.label}>{label}</h2>
      <p className={styles.value}>{value}</p>
      {chip && <span className={cn(styles.chip, tone && styles[tone])}>{chip}</span>}
      {hint && <p className={styles.hint}>{hint}</p>}
    </section>
  );
}

function retainedCardOf(amount: string): SummaryCardProps {
  return { label: texts.retained, value: formatReaisWithCents(amount), hint: texts.retainedHint };
}

function cardsOf(summary: SalesSummary): SummaryCardProps[] {
  const carriers = summary.inTransitCarriers;
  return [
    {
      label: texts.awaiting,
      value: summary.awaitingShipment,
      chip: texts.awaitingChip,
      tone: 'warning',
    },
    {
      label: texts.inTransit,
      value: summary.inTransit,
      chip: carriers.length > 0 ? texts.carriers(carriers) : undefined,
      tone: 'info',
    },
    {
      label: texts.deliveredMonth,
      value: summary.deliveredThisMonth,
      chip: texts.weekChip(summary.deliveredThisWeek),
      tone: 'positive',
    },
    retainedCardOf(summary.retainedAmount),
  ];
}

export function SalesSummaryCards({ summary }: { summary: SalesSummary }) {
  return (
    <div className={styles.cards}>
      {cardsOf(summary).map((card) => (
        <SummaryCard key={card.label} {...card} />
      ))}
    </div>
  );
}

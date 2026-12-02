import { type ReactNode, useId, useState } from 'react';

import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import {
  bestDayLabel,
  SALES_TEXT,
  unitsAndRevenueLabel,
  weekdayOf,
} from '../../seller-metrics.labels';
import { axisTicksOf } from '../../seller-metrics.period';
import type { SalesSummary } from '../../seller-metrics.types';
import styles from './SalesChart.module.css';
import { type ChartMode, SalesPlot } from './SalesPlot';

export interface SalesEmptyState {
  message: string;
  action?: ReactNode;
}

interface SalesChartProps {
  summary: SalesSummary;
  empty: SalesEmptyState;
}

const NO_VALUE = '—';

const modes: { value: ChartMode; label: string }[] = [
  { value: 'revenue', label: SALES_TEXT.revenueMode },
  { value: 'units', label: SALES_TEXT.unitsMode },
];

function ModeToggle({ mode, onChange }: { mode: ChartMode; onChange: (mode: ChartMode) => void }) {
  return (
    <div role="group" aria-label="Exibir no gráfico" className={styles.toggle}>
      {modes.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={mode === value}
          className={cn(styles.mode, mode === value && styles.active)}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Highlights({ highlights: { bestDay, today } }: Pick<SalesSummary, 'highlights'>) {
  const best = bestDay
    ? bestDayLabel(weekdayOf(bestDay.date), formatReaisWithCents(bestDay.revenue))
    : NO_VALUE;
  return (
    <dl className={styles.highlights}>
      <div>
        <dt>{SALES_TEXT.bestDay}</dt>
        <dd className={styles.bestDay}>{best}</dd>
      </div>
      <div>
        <dt>{SALES_TEXT.today}</dt>
        <dd>{unitsAndRevenueLabel(today.units, formatReaisWithCents(today.revenue))}</dd>
      </div>
    </dl>
  );
}

function EmptyPlot({ hasSalesEver, empty }: { hasSalesEver: boolean; empty: SalesEmptyState }) {
  return (
    <div className={styles.empty}>
      <p>{hasSalesEver ? SALES_TEXT.noSalesInPeriod : empty.message}</p>
      {!hasSalesEver && empty.action}
    </div>
  );
}

function Axis({ dates }: { dates: string[] }) {
  return (
    <ol className={styles.axis} aria-hidden="true">
      {axisTicksOf(dates).map(({ date, label, isToday }) => (
        <li key={date} className={cn(isToday && styles.today)}>
          {label}
        </li>
      ))}
    </ol>
  );
}

function ChartTitle({ titleId }: { titleId: string }) {
  return (
    <div>
      <h2 id={titleId} className={styles.title}>
        <span className={styles.dot} aria-hidden="true" />
        {SALES_TEXT.chartTitle}
      </h2>
      <p className={styles.description}>{SALES_TEXT.chartDescription}</p>
    </div>
  );
}

export function SalesChart({ summary, empty }: SalesChartProps) {
  const titleId = useId();
  const [mode, setMode] = useState<ChartMode>('revenue');
  const { daily, sales, highlights, hasSalesEver } = summary;

  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <header className={styles.header}>
        <ChartTitle titleId={titleId} />
        <ModeToggle mode={mode} onChange={setMode} />
      </header>
      <Highlights highlights={highlights} />
      {sales.count === 0 ? (
        <EmptyPlot hasSalesEver={hasSalesEver} empty={empty} />
      ) : (
        <SalesPlot daily={daily} mode={mode} bestDate={highlights.bestDay?.date} />
      )}
      <Axis dates={daily.map(({ date }) => date)} />
    </section>
  );
}

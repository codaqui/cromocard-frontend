import { type ReactNode, useId } from 'react';

import { Badge, type BadgeTone } from '@/components/Badge/Badge';
import { cn } from '@/utils/cn';

import styles from './KpiCard.module.css';

interface KpiTrend {
  label: string;
  tone?: BadgeTone;
}

export type KpiCardVariant = 'default' | 'inset';
export type KpiHintTone = 'muted' | 'positive';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  hintTone?: KpiHintTone;
  trend?: KpiTrend;
  variant?: KpiCardVariant;
  highlighted?: boolean;
}

interface KpiValueProps {
  value: ReactNode;
  unit?: string;
  highlighted: boolean;
}

function KpiValue({ value, unit, highlighted }: KpiValueProps) {
  return (
    <p className={cn(styles.value, highlighted && styles.highlighted)}>
      {value}
      {unit && <span className={styles.unit}> {unit}</span>}
    </p>
  );
}

export function KpiCard({
  label,
  value,
  unit,
  hint,
  hintTone = 'muted',
  trend,
  variant = 'default',
  highlighted = false,
}: KpiCardProps) {
  const labelId = useId();

  return (
    <section className={cn(styles.card, styles[variant])} aria-labelledby={labelId}>
      <header className={styles.header}>
        <h2 id={labelId} className={styles.label}>
          {label}
        </h2>
        {trend && <Badge tone={trend.tone ?? 'success'}>{trend.label}</Badge>}
      </header>
      <KpiValue value={value} unit={unit} highlighted={highlighted} />
      {hint && <p className={cn(styles.hint, styles[hintTone])}>{hint}</p>}
    </section>
  );
}

import { type ReactNode, useId } from 'react';

import { Badge, type BadgeTone } from '@/components/Badge/Badge';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';

import styles from './KpiCard.module.css';

interface KpiTrend {
  label: string;
  tone?: BadgeTone;
}

export type KpiCardVariant = 'default' | 'inset';
export type KpiHintTone = 'muted' | 'positive' | 'accent';
export type KpiValueTone = 'default' | 'highlight' | 'warning';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  hintTone?: KpiHintTone;
  trend?: KpiTrend;
  variant?: KpiCardVariant;
  valueTone?: KpiValueTone;
  icon?: IconName;
}

interface KpiValueProps {
  value: ReactNode;
  unit?: string;
  tone: KpiValueTone;
}

function KpiValue({ value, unit, tone }: KpiValueProps) {
  return (
    <p className={cn(styles.value, styles[tone])}>
      {value}
      {unit && <span className={styles.unit}> {unit}</span>}
    </p>
  );
}

interface KpiHeaderProps {
  id: string;
  label: string;
  trend?: KpiTrend;
}

function KpiHeader({ id, label, trend }: KpiHeaderProps) {
  return (
    <header className={styles.header}>
      <h2 id={id} className={styles.label}>
        {label}
      </h2>
      {trend && <Badge tone={trend.tone ?? 'success'}>{trend.label}</Badge>}
    </header>
  );
}

function KpiIcon({ name }: { name: IconName }) {
  return (
    <span className={styles.icon}>
      <Icon name={name} size={20} />
    </span>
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
  valueTone = 'default',
  icon,
}: KpiCardProps) {
  const labelId = useId();

  return (
    <section
      className={cn(styles.card, styles[variant], icon && styles.withIcon)}
      aria-labelledby={labelId}
    >
      {icon && <KpiIcon name={icon} />}
      <KpiHeader id={labelId} label={label} trend={trend} />
      <KpiValue value={value} unit={unit} tone={valueTone} />
      {hint && <p className={cn(styles.hint, styles[hintTone])}>{hint}</p>}
    </section>
  );
}

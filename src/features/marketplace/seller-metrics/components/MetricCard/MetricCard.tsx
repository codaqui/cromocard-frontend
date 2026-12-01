import { type ReactNode, useId } from 'react';

import { Badge, type BadgeTone } from '@/components/Badge/Badge';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';

import styles from './MetricCard.module.css';

export interface MetricTrend {
  label: string;
  direction: 'up' | 'down';
}

export interface MetricCardProps {
  eyebrow: string;
  title: string;
  icon: IconName;
  value: ReactNode;
  hint: ReactNode;
  trend?: MetricTrend;
}

const trendStyles: Record<MetricTrend['direction'], { tone: BadgeTone; icon: IconName }> = {
  up: { tone: 'success', icon: 'trendingUp' },
  down: { tone: 'danger', icon: 'trendingDown' },
};

function TrendBadge({ trend }: { trend: MetricTrend }) {
  const { tone, icon } = trendStyles[trend.direction];
  return (
    <Badge tone={tone} shape="tag">
      <Icon name={icon} size={12} />
      {trend.label}
    </Badge>
  );
}

export function MetricCard({ eyebrow, title, icon, value, hint, trend }: MetricCardProps) {
  const titleId = useId();

  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
        </div>
        <span className={styles.icon} aria-hidden="true">
          <Icon name={icon} size={20} />
        </span>
      </header>
      <p className={styles.value}>{value}</p>
      <p className={styles.hint}>
        {trend && <TrendBadge trend={trend} />}
        {hint}
      </p>
    </section>
  );
}

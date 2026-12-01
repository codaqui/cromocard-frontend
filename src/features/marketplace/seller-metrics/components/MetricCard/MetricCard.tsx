import { type ReactNode, useId } from 'react';

import { Badge } from '@/components/Badge/Badge';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';

import styles from './MetricCard.module.css';

export interface MetricCardProps {
  eyebrow: string;
  title: string;
  icon: IconName;
  value: ReactNode;
  hint: string;
  trend?: string;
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
      <p className={styles.value}>
        {value}
        {trend && <Badge tone="success">{trend}</Badge>}
      </p>
      <p className={styles.hint}>{hint}</p>
    </section>
  );
}

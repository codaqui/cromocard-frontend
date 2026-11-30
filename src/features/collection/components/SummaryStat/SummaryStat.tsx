import { type ReactNode, useId } from 'react';

import { cn } from '@/utils/cn';

import styles from './SummaryStat.module.css';

interface SummaryStatProps {
  label: string;
  value: ReactNode;
  hint?: string;
  highlighted?: boolean;
}

export function SummaryStat({ label, value, hint, highlighted = false }: SummaryStatProps) {
  const labelId = useId();

  return (
    <section className={styles.stat} aria-labelledby={labelId}>
      <h2 id={labelId} className={styles.label}>
        {label}
      </h2>
      <p className={cn(styles.value, highlighted && styles.highlighted)}>{value}</p>
      {hint && <p className={styles.hint}>{hint}</p>}
    </section>
  );
}

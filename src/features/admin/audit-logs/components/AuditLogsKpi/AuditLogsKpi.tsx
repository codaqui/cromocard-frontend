import { useId } from 'react';

import { formatCount, summaryHintOf } from '../../audit-logs.format';
import type { AuditLogSummary } from '../../audit-logs.types';
import styles from './AuditLogsKpi.module.css';

interface AuditLogsKpiProps {
  summary?: AuditLogSummary;
}

export function AuditLogsKpi({ summary }: AuditLogsKpiProps) {
  const labelId = useId();

  return (
    <section className={styles.card} aria-labelledby={labelId}>
      <h2 id={labelId} className={styles.label}>
        Ações registradas (30 dias)
      </h2>
      <p className={styles.value}>{summary ? formatCount(summary.total30d) : '—'}</p>
      {summary && <p className={styles.hint}>{summaryHintOf(summary)}</p>}
    </section>
  );
}

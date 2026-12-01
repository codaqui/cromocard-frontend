import { useId } from 'react';

import { Icon } from '@/components/Icon/Icon';

import { formatAverage, formatCount, formatVariation } from '../../audit-logs.format';
import type { AuditLogSummary } from '../../audit-logs.types';
import styles from './AuditLogsKpi.module.css';

const SEGMENTS = Array.from({ length: 6 }, (_, index) => index);

function SummaryHint({ summary }: { summary: AuditLogSummary }) {
  const variation = formatVariation(summary.variation);

  return (
    <p className={styles.hint}>
      {variation && <strong>{variation} em relação aos 30 dias anteriores. </strong>}
      Média de {formatAverage(summary.dailyAverage)} intervenções moderadas/dia no ecossistema
      CromoCard.
    </p>
  );
}

interface AuditLogsKpiProps {
  summary?: AuditLogSummary;
}

export function AuditLogsKpi({ summary }: AuditLogsKpiProps) {
  const labelId = useId();

  return (
    <section className={styles.card} aria-labelledby={labelId}>
      <span className={styles.icon}>
        <Icon name="verifiedUser" size={22} />
      </span>
      <h2 id={labelId} className={styles.label}>
        Ações registradas (30 dias)
      </h2>
      <p className={styles.value}>{summary ? formatCount(summary.total30d) : '—'}</p>
      {summary && <SummaryHint summary={summary} />}
      <div className={styles.segments} aria-hidden="true">
        {SEGMENTS.map((segment) => (
          <span key={segment} className={styles.segment} />
        ))}
      </div>
    </section>
  );
}

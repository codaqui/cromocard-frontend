import { Badge, type BadgeTone } from '@/components/Badge/Badge';

import type { SellerListingCounts } from '../../listings.types';
import styles from './SellerListingsSummary.module.css';

interface SummaryCardProps {
  label: string;
  value: number;
  note: string;
  tone: BadgeTone;
}

function SummaryCard({ label, value, note, tone }: SummaryCardProps) {
  return (
    <li className={styles.card}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      <Badge shape="tag" tone={tone}>
        {note}
      </Badge>
    </li>
  );
}

export function SellerListingsSummary({ counts }: { counts: SellerListingCounts }) {
  return (
    <ul className={styles.summary} aria-label="Resumo dos anúncios">
      <SummaryCard
        label="Anúncios ativos"
        value={counts.active}
        note={`+${counts.activeThisWeek} esta semana`}
        tone="success"
      />
      <SummaryCard
        label="Pausados"
        value={counts.paused}
        note="Fora do marketplace"
        tone="warning"
      />
      <SummaryCard label="Esgotados" value={counts.soldOut} note="Sem estoque" tone="danger" />
    </ul>
  );
}

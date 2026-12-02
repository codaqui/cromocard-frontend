import type { SellerListingCounts } from '../../listings.types';
import { ListingTag, type ListingTagTone } from '../ListingTag/ListingTag';
import styles from './SellerListingsSummary.module.css';

interface SummaryCardProps {
  label: string;
  value: number;
  note: string;
  tone: ListingTagTone;
}

function SummaryCard({ label, value, note, tone }: SummaryCardProps) {
  return (
    <li className={styles.card}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      <ListingTag tone={tone}>{note}</ListingTag>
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
        tone="positive"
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

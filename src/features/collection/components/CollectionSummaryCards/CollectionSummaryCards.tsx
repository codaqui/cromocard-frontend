import { KpiCard } from '@/components/KpiCard/KpiCard';

import { formatPrice, formatVariation } from '../../collection.format';
import { collectionLabels } from '../../collection.labels';
import type { CollectionSummary } from '../../collection.types';
import styles from './CollectionSummaryCards.module.css';

interface CollectionSummaryCardsProps {
  summary: Pick<CollectionSummary, 'cards' | 'estimatedValue'>;
}

function variationHint(percent: number | null): string | undefined {
  const variation = formatVariation(percent);
  return variation === null ? undefined : collectionLabels.variation(variation);
}

export function CollectionSummaryCards({ summary }: CollectionSummaryCardsProps) {
  const { cards, estimatedValue } = summary;

  return (
    <div className={styles.cards}>
      <KpiCard
        label="Valor estimado"
        value={formatPrice(estimatedValue.amount)}
        hint={variationHint(estimatedValue.variationPercent)}
      />
      <KpiCard label="Total de cartas" value={cards.total} />
      <KpiCard label="Possuo" value={cards.owned} />
      <KpiCard label="Faltantes" value={cards.missing} />
      <KpiCard label="Repetidas" value={cards.extraCopies} />
    </div>
  );
}

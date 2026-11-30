import { formatPrice, formatVariation } from '../../collection.format';
import { collectionLabels } from '../../collection.labels';
import type { CollectionSummary } from '../../collection.types';
import { SummaryStat } from '../SummaryStat/SummaryStat';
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
      <SummaryStat
        label="Valor estimado"
        value={formatPrice(estimatedValue.amount)}
        hint={variationHint(estimatedValue.variationPercent)}
        highlighted
      />
      <SummaryStat label="Total de cartas" value={cards.total} />
      <SummaryStat label="Possuo" value={cards.owned} />
      <SummaryStat label="Faltantes" value={cards.missing} />
      <SummaryStat label="Repetidas" value={cards.extraCopies} />
    </div>
  );
}

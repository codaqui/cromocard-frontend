import type { ComponentProps } from 'react';

import { KpiCard } from '@/components/KpiCard/KpiCard';

import { albumsLabels } from '../../collection.labels';
import type { CollectionSummary } from '../../collection.types';
import styles from './AlbumsIndicators.module.css';

type IndicatorsSummary = Pick<CollectionSummary, 'activeAlbums' | 'cards' | 'ownedLast7Days'>;

interface AlbumsIndicatorsProps {
  summary: IndicatorsSummary;
}

type Indicator = ComponentProps<typeof KpiCard>;

function collectionIndicatorsOf({ activeAlbums, cards, ownedLast7Days }: IndicatorsSummary) {
  return [
    {
      label: albumsLabels.albums,
      value: activeAlbums,
      unit: albumsLabels.albumsUnit,
      hint: albumsLabels.albumsHint,
      icon: 'libraryBooks',
    },
    {
      label: albumsLabels.owned,
      value: cards.owned,
      unit: albumsLabels.ownedUnit(cards.total),
      hint: albumsLabels.ownedHint(ownedLast7Days),
      icon: 'cards',
    },
  ] satisfies Indicator[];
}

function gapIndicatorsOf({ cards }: IndicatorsSummary) {
  return [
    {
      label: albumsLabels.missing,
      value: cards.missing,
      unit: albumsLabels.missingUnit,
      valueTone: 'warning',
      icon: 'folder',
    },
    {
      label: albumsLabels.extra,
      value: cards.extraCopies,
      unit: albumsLabels.extraUnit,
      icon: 'swapHoriz',
    },
  ] satisfies Indicator[];
}

function indicatorsOf(summary: IndicatorsSummary): Indicator[] {
  return [...collectionIndicatorsOf(summary), ...gapIndicatorsOf(summary)];
}

export function AlbumsIndicators({ summary }: AlbumsIndicatorsProps) {
  return (
    <div className={styles.indicators}>
      {indicatorsOf(summary).map((indicator) => (
        <KpiCard key={indicator.label} {...indicator} hintTone="accent" variant="inset" />
      ))}
    </div>
  );
}

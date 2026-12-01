import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';

import { albumDetailTexts as texts, markerLabels } from '../../album-detail.labels';
import type { CollectionCardStatus } from '../../album-detail.types';
import styles from './CardStatusMarkers.module.css';

const markers: { status: CollectionCardStatus; icon: IconName }[] = [
  { status: 'OWNED', icon: 'check' },
  { status: 'MISSING', icon: 'close' },
  { status: 'DUPLICATE', icon: 'swapHoriz' },
];

/** Mostra o status da carta; marcar fica para a CCD014 (L12), por isso os botões não têm ação. */
export function CardStatusMarkers({ status }: { status: CollectionCardStatus }) {
  return (
    <div className={styles.markers} role="group" aria-label={texts.markersLabel}>
      {markers.map((marker) => (
        <button
          key={marker.status}
          type="button"
          disabled
          aria-pressed={marker.status === status}
          className={cn(styles.marker, marker.status === status && styles[marker.status])}
        >
          <Icon name={marker.icon} size={14} />
          {markerLabels[marker.status]}
        </button>
      ))}
    </div>
  );
}

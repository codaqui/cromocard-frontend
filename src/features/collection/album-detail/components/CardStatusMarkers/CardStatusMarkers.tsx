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

interface CardStatusMarkersProps {
  status: CollectionCardStatus;
  onMark: (status: CollectionCardStatus) => void;
}

/** O marcador do status atual fica selecionado e desabilitado (R5, R14, R15); os outros marcam a carta. */
export function CardStatusMarkers({ status, onMark }: CardStatusMarkersProps) {
  return (
    <div className={styles.markers} role="group" aria-label={texts.markersLabel}>
      {markers.map((marker) => {
        const isCurrent = marker.status === status;
        return (
          <button
            key={marker.status}
            type="button"
            disabled={isCurrent}
            aria-pressed={isCurrent}
            className={cn(styles.marker, isCurrent && styles[marker.status])}
            onClick={() => onMark(marker.status)}
          >
            <Icon name={marker.icon} size={14} />
            {markerLabels[marker.status]}
          </button>
        );
      })}
    </div>
  );
}

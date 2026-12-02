import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';

import { cardStatusLabel } from '../../album-detail.labels';
import type { AlbumCard, CollectionCardStatus } from '../../album-detail.types';
import styles from './CardStatusBadge.module.css';

const iconByStatus: Record<CollectionCardStatus, IconName> = {
  OWNED: 'check',
  DUPLICATE: 'swapHoriz',
  MISSING: 'search',
};

export function CardStatusBadge({ card }: { card: Pick<AlbumCard, 'status' | 'quantity'> }) {
  return (
    <span className={cn(styles.badge, styles[card.status])} data-status={card.status}>
      <Icon name={iconByStatus[card.status]} size={12} />
      {cardStatusLabel(card)}
    </span>
  );
}

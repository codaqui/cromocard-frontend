import { CardThumb } from '@/components/CardThumb/CardThumb';
import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';

import { formatAveragePrice, formatCardNumber } from '../../album-detail.format';
import { albumDetailTexts as texts } from '../../album-detail.labels';
import type { AlbumCard, AlbumCardActions } from '../../album-detail.types';
import { CardDetailsLink } from '../CardDetailsLink/CardDetailsLink';
import { CardQuantityControl } from '../CardQuantityControl/CardQuantityControl';
import { CardStatusBadge } from '../CardStatusBadge/CardStatusBadge';
import { CardStatusMarkers } from '../CardStatusMarkers/CardStatusMarkers';
import styles from './AlbumCardTile.module.css';

function TileHeader({ card }: { card: AlbumCard }) {
  return (
    <div className={styles.top}>
      <span className={styles.number}>{formatCardNumber(card.number)}</span>
      {card.variant && <span className={styles.variant}>{card.variant}</span>}
      <button type="button" className={styles.remove} disabled aria-label={texts.remove}>
        <Icon name="delete" size={16} />
      </button>
    </div>
  );
}

function TileMedia({ card }: { card: AlbumCard }) {
  return (
    <div className={cn(styles.media, card.status === 'MISSING' && styles.missing)}>
      <CardThumb src={card.frontImageUrl} alt={card.name} />
      <span className={styles.status}>
        <CardStatusBadge card={card} />
      </span>
      <p className={styles.price}>
        <span>{texts.averagePrice}</span>
        <strong>{formatAveragePrice(card.averagePrice)}</strong>
      </p>
    </div>
  );
}

interface AlbumCardTileProps {
  card: AlbumCard;
  actions: AlbumCardActions;
}

export function AlbumCardTile({ card, actions }: AlbumCardTileProps) {
  return (
    <article className={styles.tile} aria-label={card.name}>
      <TileHeader card={card} />
      <TileMedia card={card} />
      <h3 className={styles.name}>{card.name}</h3>
      {card.description && <p className={styles.subtitle}>{card.description}</p>}
      <CardStatusMarkers status={card.status} onMark={(status) => actions.mark(card, status)} />
      <div className={styles.footer}>
        <CardQuantityControl
          quantity={card.quantity}
          isSaving={actions.isSaving(card.cardId)}
          onChange={(quantity) => actions.setQuantity(card, quantity)}
        />
        <CardDetailsLink cardId={card.cardId} name={card.name} />
      </div>
    </article>
  );
}

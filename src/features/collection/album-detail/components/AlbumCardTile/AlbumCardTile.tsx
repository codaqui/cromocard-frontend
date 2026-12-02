import { CardThumb } from '@/components/CardThumb/CardThumb';
import { cn } from '@/utils/cn';

import { formatAveragePrice, formatCardNumber } from '../../album-detail.format';
import { albumDetailTexts as texts } from '../../album-detail.labels';
import type { AlbumCard, AlbumCardActions } from '../../album-detail.types';
import { CardDetailsLink } from '../CardDetailsLink/CardDetailsLink';
import { CardQuantityControl } from '../CardQuantityControl/CardQuantityControl';
import { CardStatusBadge } from '../CardStatusBadge/CardStatusBadge';
import { CardStatusMarkers } from '../CardStatusMarkers/CardStatusMarkers';
import { RemoveCardButton } from '../RemoveCardButton/RemoveCardButton';
import styles from './AlbumCardTile.module.css';

interface AlbumCardTileProps {
  card: AlbumCard;
  actions: AlbumCardActions;
}

function TileHeader({ card, actions }: AlbumCardTileProps) {
  return (
    <div className={styles.top}>
      <span className={styles.number}>{formatCardNumber(card.number)}</span>
      {card.variant && <span className={styles.variant}>{card.variant}</span>}
      <RemoveCardButton
        className={styles.remove}
        disabled={card.quantity === 0 || actions.isSaving(card.cardId)}
        onClick={() => actions.askRemove(card)}
      />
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

export function AlbumCardTile({ card, actions }: AlbumCardTileProps) {
  return (
    <article className={styles.tile} aria-label={card.name}>
      <TileHeader card={card} actions={actions} />
      <TileMedia card={card} />
      <h3 className={styles.name}>{card.name}</h3>
      {card.description && <p className={styles.subtitle}>{card.description}</p>}
      <CardStatusMarkers status={card.status} onMark={(status) => actions.mark(card, status)} />
      <div className={styles.footer}>
        <CardQuantityControl
          quantity={card.quantity}
          isSaving={actions.isSaving(card.cardId)}
          onChange={(quantity) => actions.setQuantity(card, quantity)}
          onDecrement={() => actions.decrement(card)}
        />
        <CardDetailsLink cardId={card.cardId} name={card.name} />
      </div>
    </article>
  );
}

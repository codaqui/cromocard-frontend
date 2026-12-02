import { CardThumb } from '@/components/CardThumb/CardThumb';

import { formatAveragePrice, formatCardNumber } from '../../album-detail.format';
import { albumDetailTexts as texts } from '../../album-detail.labels';
import type { AlbumCard, AlbumCardActions } from '../../album-detail.types';
import { CardDetailsLink } from '../CardDetailsLink/CardDetailsLink';
import { CardQuantityControl } from '../CardQuantityControl/CardQuantityControl';
import { CardStatusBadge } from '../CardStatusBadge/CardStatusBadge';
import { CardStatusMarkers } from '../CardStatusMarkers/CardStatusMarkers';
import styles from './AlbumCardRow.module.css';

function RowFacts({ card }: { card: AlbumCard }) {
  return (
    <div className={styles.facts}>
      {card.variant && <span className={styles.variant}>{card.variant}</span>}
      <CardStatusBadge card={card} />
      <p className={styles.price}>
        {texts.averagePrice} <strong>{formatAveragePrice(card.averagePrice)}</strong>
      </p>
    </div>
  );
}

/** A mesma carta da grade em lista; sem frame no Figma, segue o estilo do cartão (L5). */
export function AlbumCardRow({ card, actions }: { card: AlbumCard; actions: AlbumCardActions }) {
  return (
    <article className={styles.row} aria-label={card.name}>
      <div className={styles.thumb}>
        <CardThumb src={card.frontImageUrl} alt={card.name} />
      </div>
      <div className={styles.identity}>
        <span className={styles.number}>{formatCardNumber(card.number)}</span>
        <h3 className={styles.name}>{card.name}</h3>
        {card.description && <p className={styles.subtitle}>{card.description}</p>}
      </div>
      <RowFacts card={card} />
      <CardStatusMarkers status={card.status} onMark={(status) => actions.mark(card, status)} />
      <div className={styles.actions}>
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

import { Badge } from '@/components/Badge/Badge';
import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { cardListingsPathFor, cardProfilePathFor } from '@/routes/paths';

import { formatPrice } from '../../collection.format';
import { priceLabelOf, statusLabelOf, statusTones } from '../../collection.labels';
import type { CollectionCardItem } from '../../collection.types';
import styles from './CollectionCardTile.module.css';

interface CollectionCardTileProps {
  card: CollectionCardItem;
  canAnnounce: boolean;
}

interface CardAction {
  label: string;
  to: string;
  primary?: boolean;
}

function actionOf(card: CollectionCardItem, canAnnounce: boolean): CardAction {
  if (card.status === 'MISSING') {
    return { label: 'Comprar no marketplace', to: cardListingsPathFor(card.cardId), primary: true };
  }
  if (card.status === 'DUPLICATE' && canAnnounce) {
    return { label: 'Anunciar repetida', to: cardListingsPathFor(card.cardId) };
  }
  return { label: 'Ver carta', to: cardProfilePathFor(card.cardId) };
}

function originOf({ category, album }: CollectionCardItem): string {
  return category ? `${category.name} • ${album.title}` : album.title;
}

function priceOf(card: CollectionCardItem): string {
  return formatPrice(card.status === 'MISSING' ? card.lowestListingPrice : card.averagePrice);
}

export function CollectionCardTile({ card, canAnnounce }: CollectionCardTileProps) {
  const action = actionOf(card, canAnnounce);

  return (
    <article className={styles.tile} aria-label={card.name}>
      <div className={styles.image}>
        {card.frontImageUrl && <img src={card.frontImageUrl} alt="" loading="lazy" />}
      </div>
      <p className={styles.origin}>{originOf(card)}</p>
      <h3 className={styles.name}>{card.name}</h3>
      <Badge tone={statusTones[card.status]} shape="tag" size="sm">
        {statusLabelOf(card)}
      </Badge>
      <p className={styles.priceLabel}>{priceLabelOf(card)}</p>
      <p className={styles.price}>{priceOf(card)}</p>
      <ButtonLink
        to={action.to}
        variant={action.primary ? 'primary' : 'secondary'}
        size="sm"
        className={styles.action}
      >
        {action.label}
      </ButtonLink>
    </article>
  );
}

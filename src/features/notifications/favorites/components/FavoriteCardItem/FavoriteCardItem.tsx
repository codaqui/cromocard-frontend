import { Link } from 'react-router';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { cardListingsPathFor, cardProfilePathFor } from '@/routes/paths';
import { formatReaisWithCents } from '@/utils/formatReais';

import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoriteCard } from '../../favorites.types';
import styles from './FavoriteCardItem.module.css';

interface FavoriteCardItemProps {
  favorite: FavoriteCard;
  isRemoving: boolean;
  onRemove: (favorite: FavoriteCard) => void;
}

function Price({ value, cardId }: { value: string | null; cardId: string }) {
  if (!value) return <p className={styles.noListings}>{t.noListings}</p>;
  return (
    <>
      <p className={styles.price}>{formatReaisWithCents(value)}</p>
      <ButtonLink to={cardListingsPathFor(cardId)} className={styles.buy}>
        {t.buy}
      </ButtonLink>
    </>
  );
}

export function FavoriteCardItem({ favorite, isRemoving, onRemove }: FavoriteCardItemProps) {
  const { card } = favorite;
  const cardPath = cardProfilePathFor(card.id);
  return (
    <li className={styles.item}>
      <Link to={cardPath} className={styles.imageLink} tabIndex={-1} aria-hidden="true">
        {card.frontImageUrl && <img src={card.frontImageUrl} alt="" className={styles.image} />}
      </Link>
      <button
        type="button"
        className={styles.heart}
        aria-label={t.removeFrom(card.name)}
        disabled={isRemoving}
        onClick={() => onRemove(favorite)}
      >
        ♥
      </button>
      <Link to={cardPath} className={styles.name}>
        {card.name}
      </Link>
      <p className={styles.subtitle}>{t.subtitle(card.album?.title, card.number)}</p>
      <Price value={favorite.lowestListingPrice} cardId={card.id} />
    </li>
  );
}

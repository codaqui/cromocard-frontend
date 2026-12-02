import { Link } from 'react-router';

import { CardThumb } from '@/components/CardThumb/CardThumb';
import { cardProfilePathFor } from '@/routes/paths';

import { searchLabels } from '../../search.labels';
import type { CatalogCard } from '../../search.types';
import styles from './CatalogCardResult.module.css';

const metaOf = ({ album, rarity }: CatalogCard) =>
  [album?.title, rarity?.name].filter(Boolean).join(' • ');

export function CatalogCardResult({ card }: { card: CatalogCard }) {
  const meta = metaOf(card);
  return (
    <Link className={styles.card} to={cardProfilePathFor(card.id)}>
      <CardThumb src={card.frontImageUrl} alt={card.name} />
      {card.number && (
        <span className={styles.number}>{searchLabels.catalog.number(card.number)}</span>
      )}
      <span className={styles.name}>{card.name}</span>
      {meta && <span className={styles.meta}>{meta}</span>}
    </Link>
  );
}

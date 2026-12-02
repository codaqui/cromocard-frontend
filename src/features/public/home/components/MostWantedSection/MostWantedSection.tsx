import { Link } from 'react-router';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { cardProfilePathFor, paths } from '@/routes/paths';

import { formatPrice, joinMeta } from '@/components/ListingCard/listingCard.format';
import { CardThumb } from '@/components/CardThumb/CardThumb';
import { salesLabel } from '../../home.format';
import { homeLabels } from '../../home.labels';
import { useMostWanted } from '../../home.queries';
import type { MostWantedCard } from '../../home.types';
import { SectionHeader } from '../SectionHeader/SectionHeader';
import styles from './MostWantedSection.module.css';

const labels = homeLabels.mostWanted;

function MostWantedItem({ item }: { item: MostWantedCard }) {
  const { card, category, salesCount, fromPrice } = item;
  return (
    <li>
      <Link to={cardProfilePathFor(card.id)} className={styles.card}>
        <CardThumb src={card.imageUrl} alt={card.name} />
        <span className={styles.meta}>{joinMeta(salesLabel(salesCount), category?.name)}</span>
        <span className={styles.name}>{card.name}</span>
        {fromPrice && (
          <span className={styles.price}>
            <span className={styles.priceLabel}>{labels.fromPrice}</span>
            {formatPrice(fromPrice)}
          </span>
        )}
      </Link>
    </li>
  );
}

function MostWantedBody({ items }: { items: MostWantedCard[] }) {
  return (
    <ul className={styles.grid}>
      {items.map((item) => (
        <MostWantedItem key={item.card.id} item={item} />
      ))}
    </ul>
  );
}

export function MostWantedSection() {
  const { data, isPending, isError } = useMostWanted();

  const hasNoSalesInWindow = data?.length === 0;
  if (hasNoSalesInWindow) return null;
  return (
    <section className={styles.section} aria-labelledby="most-wanted-title">
      <SectionHeader
        id="most-wanted-title"
        title={labels.title}
        linkLabel={labels.seeAll}
        linkTo={paths.marketplace}
      />
      {isPending && <LoadingState />}
      {isError && <ErrorState message={labels.error} />}
      {data && <MostWantedBody items={data} />}
    </section>
  );
}

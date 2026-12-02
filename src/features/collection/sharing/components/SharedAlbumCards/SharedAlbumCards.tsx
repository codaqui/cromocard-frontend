import { useState } from 'react';

import { Badge } from '@/components/Badge/Badge';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Pagination } from '@/components/Pagination/Pagination';

import { sharedPageLabels, statusLabelOf, statusTones } from '../../sharing.labels';
import { useSharedAlbumCards } from '../../sharing.queries';
import { SHARED_CARDS_PAGE_SIZE, type SharedAlbum, type SharedCard } from '../../sharing.types';
import styles from './SharedAlbumCards.module.css';

interface SharedAlbumCardsProps {
  username: string;
  album: SharedAlbum;
}

function SharedCardTile({ card }: { card: SharedCard }) {
  return (
    <article className={styles.tile} aria-label={card.name}>
      <div className={styles.image}>
        {card.frontImageUrl && <img src={card.frontImageUrl} alt="" loading="lazy" />}
      </div>
      <h4 className={styles.name}>{card.name}</h4>
      <Badge tone={statusTones[card.status]} shape="tag" size="sm">
        {statusLabelOf(card)}
      </Badge>
    </article>
  );
}

function CardsGrid({ cards }: { cards: SharedCard[] }) {
  if (cards.length === 0) return <EmptyState title={sharedPageLabels.noCards} />;
  return (
    <ul className={styles.grid}>
      {cards.map((card) => (
        <li key={card.cardId}>
          <SharedCardTile card={card} />
        </li>
      ))}
    </ul>
  );
}

function useAlbumCardsPage(username: string, albumId: string) {
  const [page, setPage] = useState(1);
  const query = useSharedAlbumCards(username, albumId, { page, pageSize: SHARED_CARDS_PAGE_SIZE });
  return { page, setPage, query };
}

/** As cartas de um álbum da coleção pública, com o que o dono tem (R9, CA6), 24 por página. */
export function SharedAlbumCards({ username, album }: SharedAlbumCardsProps) {
  const { page, setPage, query } = useAlbumCardsPage(username, album.albumId);
  const { data, isPending, error } = query;
  const title = sharedPageLabels.cardsOf(album.title);

  return (
    <section className={styles.section} aria-label={title}>
      <h3 className={styles.heading}>{title}</h3>
      {isPending && <LoadingState />}
      {error && <ErrorState message={error.message} />}
      {data && <CardsGrid cards={data.data} />}
      {data && <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} />}
    </section>
  );
}

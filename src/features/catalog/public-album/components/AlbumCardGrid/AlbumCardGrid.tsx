import { type FormEvent, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { CardThumb } from '@/components/CardThumb/CardThumb';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { cardProfilePathFor } from '@/routes/paths';

import { publicAlbumLabels as labels } from '../../public-album.labels';
import { useAlbumCards } from '../../public-album.queries';
import type { AlbumCard } from '../../public-album.types';
import styles from './AlbumCardGrid.module.css';

const MIN_TERM = 2;

function CardItem({ card }: { card: AlbumCard }) {
  return (
    <article className={styles.card}>
      <CardThumb src={card.frontImageUrl} alt={card.name} />
      {card.number && <span className={styles.number}>{labels.number(card.number)}</span>}
      <h3 className={styles.name}>{card.name}</h3>
      <ButtonLink
        variant="secondary"
        className={styles.see}
        to={cardProfilePathFor(card.id)}
        aria-label={`${labels.seeCard} ${card.name}`}
      >
        {labels.seeCard}
      </ButtonLink>
    </article>
  );
}

function CardSearch({ onSearch }: { onSearch: (term: string | undefined) => void }) {
  const [text, setText] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const term = text.trim();
    onSearch(term.length >= MIN_TERM ? term : undefined);
  };
  return (
    <form role="search" className={styles.search} onSubmit={submit}>
      <Icon name="search" size={16} />
      <input
        type="search"
        className={styles.input}
        aria-label={labels.searchCards}
        placeholder={labels.searchCards}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </form>
  );
}

function LoadMore({ isLoading, onLoadMore }: { isLoading: boolean; onLoadMore: () => void }) {
  return (
    <Button variant="secondary" disabled={isLoading} onClick={onLoadMore}>
      {isLoading ? labels.loadingMore : labels.loadMore}
    </Button>
  );
}

function Cards({ query }: { query: ReturnType<typeof useAlbumCards> }) {
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  if (isPending) return <LoadingState />;
  if (isError) return <ErrorState message={labels.error} />;
  const cards = data.pages.flatMap((page) => page.data);
  if (cards.length === 0) return <EmptyState title={labels.noCards} />;
  return (
    <>
      <ul className={styles.grid} aria-label="Cartas do álbum">
        {cards.map((card) => (
          <li key={card.id}>
            <CardItem card={card} />
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <LoadMore isLoading={isFetchingNextPage} onLoadMore={() => void fetchNextPage()} />
      )}
    </>
  );
}

export function AlbumCardGrid({ albumId, totalCards }: { albumId: string; totalCards: number }) {
  const [term, setTerm] = useState<string | undefined>();
  return (
    <section className={styles.section} aria-labelledby="album-cards">
      <div className={styles.heading}>
        <h2 id="album-cards" className={styles.title}>
          {labels.cardsTitle(totalCards)}
        </h2>
        <CardSearch onSearch={setTerm} />
      </div>
      <Cards query={useAlbumCards(albumId, term)} />
    </section>
  );
}

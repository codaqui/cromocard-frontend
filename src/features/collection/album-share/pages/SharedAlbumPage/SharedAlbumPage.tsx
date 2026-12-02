import { useParams } from 'react-router';

import { CardThumb } from '@/components/CardThumb/CardThumb';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';

import { formatHighlightNumber } from '../../album-share.format';
import { shareCardTexts, sharedAlbumTexts as texts } from '../../album-share.labels';
import { useSharedAlbum } from '../../album-share.queries';
import type { ShareCardSummary, SharedAlbum } from '../../album-share.types';
import { ShareProgressCard } from '../../components/ShareProgressCard/ShareProgressCard';
import styles from './SharedAlbumPage.module.css';

const isNotFound = (error: Error) => error instanceof ApiError && error.status === HTTP_NOT_FOUND;

function MissingCard({ card }: { card: ShareCardSummary }) {
  return (
    <li className={styles.missingCard}>
      <CardThumb src={card.frontImageUrl} alt={card.name} />
      {card.number && (
        <span className={styles.number}>
          {shareCardTexts.cardNumber(formatHighlightNumber(card.number))}
        </span>
      )}
      <span className={styles.name}>{card.name}</span>
    </li>
  );
}

/** Com a opção ligada, a lista de todas as faltantes; desligada (`null`), só o progresso (R8, R9, CA14). */
function MissingCards({ cards }: { cards: ShareCardSummary[] | null }) {
  if (cards === null) return null;
  return (
    <section className={styles.missing} aria-labelledby="shared-album-missing">
      <p className={styles.missingHead}>
        <span id="shared-album-missing" className={styles.missingTitle}>
          {texts.missingTitle}
        </span>
        <span className={styles.missingCount}>{texts.missingCount(cards.length)}</span>
      </p>
      {cards.length === 0 ? (
        <p className={styles.complete}>{texts.noMissing}</p>
      ) : (
        <ul className={styles.missingGrid}>
          {cards.map((card) => (
            <MissingCard key={card.cardId} card={card} />
          ))}
        </ul>
      )}
    </section>
  );
}

function SharedAlbumContent({ album }: { album: SharedAlbum }) {
  return (
    <div className={styles.page}>
      <h1 className={styles.eyebrow}>{texts.eyebrow}</h1>
      <ShareProgressCard card={album} />
      <MissingCards cards={album.missingCards} />
    </div>
  );
}

/** `/u/<nome de usuário>/albuns/<id do álbum>`: o progresso do álbum, sem login (R9, L10); privado, "não encontrado" (R16). */
export function SharedAlbumPage() {
  const { username = '', albumId = '' } = useParams();
  const { data, isPending, error } = useSharedAlbum(username, albumId);
  if (isPending) return <LoadingState />;
  if (error && isNotFound(error)) {
    return <EmptyState title={texts.notFoundTitle} message={texts.notFoundMessage} />;
  }
  if (error) return <ErrorState message={texts.loadFailed} />;
  return <SharedAlbumContent album={data} />;
}

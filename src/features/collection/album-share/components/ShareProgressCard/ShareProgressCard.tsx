import { CardThumb } from '@/components/CardThumb/CardThumb';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { formatReais, formatReaisWithCents } from '@/utils/formatReais';

import {
  type AlbumProgress,
  albumProgressOf,
  type AvailableProgress,
} from '../../album-share.progress';
import { formatHighlightNumber, formatUpdatedAt } from '../../album-share.format';
import { shareCardTexts as texts } from '../../album-share.labels';
import type { AlbumHighlight, AlbumShareCard } from '../../album-share.types';
import styles from './ShareProgressCard.module.css';

interface ShareProgressCardProps {
  card: AlbumShareCard;
}

function CardHead({ card }: ShareProgressCardProps) {
  return (
    <header className={styles.head}>
      <div className={styles.identity}>
        <p className={styles.badges}>
          <span className={styles.official}>{texts.official}</span>
          <span className={styles.brand}>
            <Icon name="checkCircleOutline" size={12} />
            {texts.brand}
          </span>
        </p>
        <h3 className={styles.title}>{card.title}</h3>
        {card.username && <p className={styles.collector}>{texts.collector(card.username)}</p>}
      </div>
      <p className={styles.value}>
        <span className={styles.valueLabel}>{texts.estimatedValue}</span>
        <strong>{formatReaisWithCents(card.estimatedValue)}</strong>
      </p>
    </header>
  );
}

function AvailableProgressBox({ progress }: { progress: AvailableProgress }) {
  const { percentage, ownedCards, totalCards, missingCards } = progress;
  return (
    <>
      <p className={styles.progressLine}>
        <strong className={styles.percentage}>{texts.completed(percentage)}</strong>
        <span className={styles.ofTotal}>{texts.ofTotal(ownedCards, totalCards)}</span>
        <span className={styles.remaining}>{texts.remaining(missingCards)}</span>
      </p>
      <progress
        className={styles.bar}
        value={Math.min(ownedCards, totalCards)}
        max={totalCards}
        aria-label={texts.completed(percentage)}
      />
    </>
  );
}

/** Sem total de cartas, "Progresso indisponível" no lugar do percentual e da barra (L13). */
function ProgressBox({ progress }: { progress: AlbumProgress }) {
  return (
    <div className={styles.progress}>
      {progress.available ? (
        <AvailableProgressBox progress={progress} />
      ) : (
        <p className={styles.progressLine}>
          <strong className={styles.percentage}>{texts.unavailable}</strong>
        </p>
      )}
    </div>
  );
}

interface Stat {
  title: string;
  value: string;
  icon: IconName;
  tone?: 'owned';
}

function statsOf(card: AlbumShareCard, progress: AlbumProgress): Stat[] {
  const available = progress.available ? progress : null;
  return [
    {
      title: texts.ownedTitle,
      value: texts.owned(progress.ownedCards, available?.percentage),
      icon: 'checkCircleOutline',
      tone: 'owned',
    },
    {
      title: texts.missingTitle,
      value: available ? texts.missing(available.missingCards) : '—',
      icon: 'pending',
    },
    { title: texts.extraTitle, value: texts.extra(card.counts.extraCopies), icon: 'swapHoriz' },
  ];
}

function Stats({ stats }: { stats: Stat[] }) {
  return (
    <ul className={styles.stats}>
      {stats.map(({ title, value, icon, tone }) => (
        <li key={title} className={styles.stat}>
          <span className={styles.statTitle}>{title}</span>
          <span className={tone === 'owned' ? styles.statOwned : styles.statValue}>
            <Icon name={icon} size={16} />
            {value}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Highlight({ highlight }: { highlight: AlbumHighlight }) {
  return (
    <li className={styles.highlight}>
      <span className={styles.thumb}>
        <CardThumb src={highlight.frontImageUrl} alt={highlight.name} />
      </span>
      <span className={styles.highlightText}>
        <strong className={styles.highlightName}>{highlight.name}</strong>
        {highlight.number && (
          <span className={styles.highlightNumber}>
            {texts.cardNumber(formatHighlightNumber(highlight.number))}
          </span>
        )}
        <span className={styles.highlightPrice}>{formatReais(highlight.averagePrice)}</span>
      </span>
    </li>
  );
}

/** Os destaques só aparecem com carta possuída vendida nos últimos 30 dias (R14, L13). */
function Highlights({ highlights }: { highlights: AlbumHighlight[] }) {
  if (highlights.length === 0) return null;
  return (
    <section className={styles.highlights} aria-label={texts.highlightsTitle}>
      <p className={styles.highlightsHead}>
        <span className={styles.highlightsTitle}>{texts.highlightsTitle}</span>
        <span className={styles.highlightsCount}>{texts.highlightsCount(highlights.length)}</span>
      </p>
      <ul className={styles.highlightList}>
        {highlights.map((highlight) => (
          <Highlight key={highlight.cardId} highlight={highlight} />
        ))}
      </ul>
    </section>
  );
}

/** O cartão do progresso do álbum (frame 1160-25301): o mesmo no modal e na página do link (R3, R14, R15). */
export function ShareProgressCard({ card }: ShareProgressCardProps) {
  const progress = albumProgressOf(card.totalCards, card.counts);
  return (
    <article className={styles.card} aria-label={card.title}>
      <CardHead card={card} />
      <ProgressBox progress={progress} />
      <Stats stats={statsOf(card, progress)} />
      <Highlights highlights={card.highlights} />
      <p className={styles.updated}>{texts.updated(formatUpdatedAt(card.updatedAt))}</p>
    </article>
  );
}

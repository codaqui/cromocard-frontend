import { formatReais, formatReaisWithCents } from '@/utils/formatReais';

import { type AlbumProgress, albumProgressOf } from '../album-detail/album-detail.progress';
import { formatHighlightNumber, formatUpdatedAt } from './album-share.format';
import { shareCardTexts as texts } from './album-share.labels';
import type { AlbumHighlight, AlbumShareCard } from './album-share.types';

/** Os textos do cartão, na ordem em que a imagem PNG os desenha (R3, R12, R14, R15). */
export interface ShareSnapshot {
  eyebrow: string;
  title: string;
  collector: string | null;
  value: string;
  progress: string;
  remaining: string | null;
  /** De 0 a 1; `null` sem total de cartas (L13). */
  fill: number | null;
  totals: string;
  highlights: string[];
  updated: string;
}

const FULL = 100;

function progressTextsOf(progress: AlbumProgress) {
  if (!progress.available) return { progress: texts.unavailable, remaining: null, fill: null };
  const { percentage, ownedCards, totalCards, missingCards } = progress;
  return {
    progress: `${texts.completed(percentage)} ${texts.ofTotal(ownedCards, totalCards)}`,
    remaining: texts.remaining(missingCards),
    fill: percentage / FULL,
  };
}

function totalsOf(card: AlbumShareCard, progress: AlbumProgress): string {
  const owned = progress.available
    ? texts.owned(progress.ownedCards, progress.percentage)
    : texts.owned(progress.ownedCards);
  const missing = progress.available ? texts.missing(progress.missingCards) : '—';
  return [owned, missing, texts.extra(card.counts.extraCopies)].join(' • ');
}

const highlightLineOf = ({ name, number, averagePrice }: AlbumHighlight) =>
  [name, number && texts.cardNumber(formatHighlightNumber(number)), formatReais(averagePrice)]
    .filter(Boolean)
    .join(' • ');

export function shareSnapshotOf(card: AlbumShareCard, now = new Date()): ShareSnapshot {
  const progress = albumProgressOf(card.totalCards, card.counts);
  return {
    eyebrow: `${texts.official} • ${texts.brand}`,
    title: card.title,
    collector: card.username && texts.collector(card.username),
    value: `${texts.estimatedValue} ${formatReaisWithCents(card.estimatedValue)}`,
    ...progressTextsOf(progress),
    totals: totalsOf(card, progress),
    highlights: card.highlights.map(highlightLineOf),
    updated: texts.updated(formatUpdatedAt(card.updatedAt, now)),
  };
}

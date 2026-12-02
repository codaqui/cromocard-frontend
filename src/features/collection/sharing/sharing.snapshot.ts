import { formatPercent } from '../collection.format';
import type { CollectionAlbum, CollectionSummary } from '../collection.types';
import type { CollectionSnapshot } from './sharing.image';
import { sharingLabels } from './sharing.labels';

export interface SnapshotSource {
  summary: CollectionSummary;
  albums: CollectionAlbum[];
  username: string | null;
}

export function initialsOf(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

/** O resumo do modal (R12, L6) e da imagem (R13): contadores da CCD007 e o progresso de cada álbum. */
export function snapshotOf({ summary, albums, username }: SnapshotSource): CollectionSnapshot {
  const { activeAlbums, cards, collector } = summary;
  return {
    initials: initialsOf(username ?? collector.firstName),
    eyebrow: username ? sharingLabels.collectionOf(username) : sharingLabels.yourCollection,
    totals: sharingLabels.totals(activeAlbums, cards.owned, cards.extraCopies),
    progress: albums
      .map(({ title, progressPercentage }) =>
        sharingLabels.albumProgress(title, formatPercent(progressPercentage)),
      )
      .join(' • '),
  };
}

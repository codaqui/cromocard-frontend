import { describe, expect, it } from 'vitest';

import type { CollectionAlbum, CollectionSummary } from '../collection.types';
import { snapshotOf } from './sharing.snapshot';

function summary(cards: Partial<CollectionSummary['cards']>, activeAlbums = 4): CollectionSummary {
  return {
    collector: { firstName: 'Gabriel', memberSince: '2026-10-01' },
    activeAlbums,
    averageProgress: 72,
    cards: { total: 264, owned: 184, missing: 80, extraCopies: 28, ...cards },
    ownedLast7Days: 0,
    estimatedValue: { amount: '0.00', variationPercent: null },
    featuredAlbum: null,
  };
}

const album = (title: string, progressPercentage: number) =>
  ({ albumId: title, title, progressPercentage }) as CollectionAlbum;

const ALBUMS = [
  album('Copa do Mundo 2026', 82.4),
  album('Destinos Brilhantes', 60),
  album('Romance Dawn', 90.9),
  album('Legend of Blue Eyes', 57),
];

describe('snapshotOf', () => {
  it('R12: resumo como o Figma, com as iniciais, os contadores da CCD007 e o progresso de cada álbum', () => {
    expect(snapshotOf({ summary: summary({}), albums: ALBUMS, username: 'gabriel12' })).toEqual({
      initials: 'GA',
      eyebrow: 'Coleção de @gabriel12',
      totals: '4 álbuns • 184 cartas • 28 repetidas',
      progress:
        'Copa do Mundo 2026 82% • Destinos Brilhantes 60% • Romance Dawn 90% • Legend of Blue Eyes 57%',
    });
  });

  it('R12: usa o singular com 1 álbum, 1 carta e 1 repetida', () => {
    const snapshot = snapshotOf({
      summary: summary({ owned: 1, extraCopies: 1 }, 1),
      albums: [album('Copa do Mundo 2026', 2)],
      username: 'gabriel12',
    });

    expect(snapshot.totals).toBe('1 álbum • 1 carta • 1 repetida');
  });

  it('R14: sem nome de usuário, o resumo é da sua coleção, com as iniciais do primeiro nome', () => {
    const snapshot = snapshotOf({ summary: summary({}), albums: [], username: null });

    expect(snapshot).toMatchObject({ initials: 'GA', eyebrow: 'Sua coleção', progress: '' });
  });
});

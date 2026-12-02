import { type InfiniteData, QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import {
  changeCard,
  changeCounts,
  restoreAlbum,
  snapshotAlbum,
  writeMarking,
} from './album-detail.cache';
import { albumDetailKeys } from './album-detail.keys';
import type { AlbumCard, AlbumCardsPage, CollectionAlbum } from './album-detail.types';

const card = (cardId: string, overrides: Partial<AlbumCard> = {}): AlbumCard => ({
  cardId,
  number: cardId,
  name: `Carta ${cardId}`,
  description: null,
  variant: null,
  frontImageUrl: null,
  status: 'MISSING',
  quantity: 0,
  averagePrice: null,
  ...overrides,
});

const listOf = (...cards: AlbumCard[]): InfiniteData<AlbumCardsPage> => ({
  pages: [{ data: cards, meta: { page: 1, pageSize: 24, total: cards.length, totalPages: 1 } }],
  pageParams: [1],
});

const COPA = {
  albumId: 'copa',
  counts: { all: 54, owned: 43, missing: 11, duplicateCards: 7, extraCopies: 7 },
} as CollectionAlbum;

function cacheWithAlbum() {
  const queryClient = new QueryClient();
  queryClient.setQueryData(albumDetailKeys.detail('copa'), COPA);
  queryClient.setQueryData(
    albumDetailKeys.cards('copa', { tab: 'ALL' }),
    listOf(card('9'), card('10')),
  );
  queryClient.setQueryData(albumDetailKeys.cards('copa', { tab: 'MISSING' }), listOf(card('9')));
  queryClient.setQueryData(albumDetailKeys.cards('destinos', { tab: 'ALL' }), listOf(card('9')));
  return queryClient;
}

const statusIn = (queryClient: QueryClient, albumId: string, tab: 'ALL' | 'MISSING') =>
  queryClient
    .getQueryData<InfiniteData<AlbumCardsPage>>(albumDetailKeys.cards(albumId, { tab }))
    ?.pages[0]?.data.map(({ cardId, status }) => `${cardId}:${status}`);

describe('album-detail.cache', () => {
  it('R10: a carta muda em todas as abas do álbum em cache, e só nele', () => {
    const queryClient = cacheWithAlbum();

    changeCard(queryClient, { albumId: 'copa', cardId: '9' }, (cached) => ({
      ...cached,
      status: 'OWNED',
    }));

    expect(statusIn(queryClient, 'copa', 'ALL')).toEqual(['9:OWNED', '10:MISSING']);
    expect(statusIn(queryClient, 'copa', 'MISSING')).toEqual(['9:OWNED']);
    expect(statusIn(queryClient, 'destinos', 'ALL')).toEqual(['9:MISSING']);
  });

  it('R11: desfazer devolve a carta e as contagens de antes da marcação', () => {
    const queryClient = cacheWithAlbum();
    const snapshot = snapshotAlbum(queryClient, 'copa');
    changeCard(queryClient, { albumId: 'copa', cardId: '9' }, (cached) => ({
      ...cached,
      status: 'DUPLICATE',
    }));
    changeCounts(queryClient, 'copa', (counts) => ({
      ...counts,
      duplicateCards: 8,
      extraCopies: 8,
    }));

    restoreAlbum(queryClient, snapshot);

    expect(statusIn(queryClient, 'copa', 'ALL')).toEqual(['9:MISSING', '10:MISSING']);
    expect(queryClient.getQueryData(albumDetailKeys.detail('copa'))).toEqual(COPA);
  });

  it('R11: sem nada guardado (a previsão nem chegou a rodar), desfazer não muda o cache', () => {
    const queryClient = cacheWithAlbum();

    restoreAlbum(queryClient, undefined);

    expect(statusIn(queryClient, 'copa', 'ALL')).toEqual(['9:MISSING', '10:MISSING']);
    expect(queryClient.getQueryData(albumDetailKeys.detail('copa'))).toEqual(COPA);
  });

  it('R9: a resposta da API grava a carta e as contagens do cabeçalho', () => {
    const queryClient = cacheWithAlbum();
    const counts = { all: 54, owned: 44, missing: 10, duplicateCards: 7, extraCopies: 7 };

    writeMarking(queryClient, {
      card: { cardId: '9', status: 'OWNED', quantity: 1 },
      album: { albumId: 'copa', progressPercentage: 81.48, counts },
    });

    expect(statusIn(queryClient, 'copa', 'MISSING')).toEqual(['9:OWNED']);
    expect(
      queryClient.getQueryData<CollectionAlbum>(albumDetailKeys.detail('copa'))?.counts,
    ).toEqual(counts);
  });

  it('R10: sem o cabeçalho e sem listas em cache, nada é criado', () => {
    const queryClient = new QueryClient();

    changeCounts(queryClient, 'copa', (counts) => ({ ...counts, owned: 1 }));
    changeCard(queryClient, { albumId: 'copa', cardId: '9' }, (cached) => cached);

    expect(queryClient.getQueryData(albumDetailKeys.detail('copa'))).toBeUndefined();
    expect(queryClient.getQueryData(albumDetailKeys.cards('copa', { tab: 'ALL' }))).toBeUndefined();
  });
});

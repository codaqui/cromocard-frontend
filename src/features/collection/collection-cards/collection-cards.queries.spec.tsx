import { type InfiniteData, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { albumDetailKeys } from '../album-detail/album-detail.keys';
import type {
  AlbumCard,
  AlbumCardsPage,
  CollectionAlbum,
} from '../album-detail/album-detail.types';
import { cardSearchKeys } from '../card-search/card-search.queries';
import type { CardSearchResult } from '../card-search/card-search.types';
import { collectionCardsApi } from './collection-cards.api';
import {
  collectionCardsKeys,
  useAddCardToCollection,
  useCollectionCardHolding,
  useUpdateCardQuantity,
} from './collection-cards.queries';
import type { AddedCard } from './collection-cards.types';

vi.mock('./collection-cards.api', () => ({
  collectionCardsApi: { add: vi.fn(), updateQuantity: vi.fn(), holding: vi.fn() },
}));

const mocked = vi.mocked(collectionCardsApi);
const COUNTS_BEFORE = { all: 54, owned: 43, missing: 11, duplicateCards: 0, extraCopies: 0 };
const COUNTS_AFTER = { all: 54, owned: 44, missing: 10, duplicateCards: 0, extraCopies: 0 };

const result = (id: string): CardSearchResult => ({
  id,
  name: `Carta ${id}`,
  number: id,
  variant: null,
  frontImageUrl: null,
  album: { id: 'copa', title: 'Copa do Mundo 2026' },
  inCollection: null,
});

const albumCard = (cardId: string): AlbumCard => ({
  cardId,
  number: cardId,
  name: `Carta ${cardId}`,
  description: null,
  variant: null,
  frontImageUrl: null,
  status: 'MISSING',
  quantity: 0,
  averagePrice: null,
});

const ADDED: AddedCard = {
  card: { cardId: '09', status: 'OWNED', quantity: 1 },
  album: { albumId: 'copa', progressPercentage: 81.48, counts: COUNTS_AFTER },
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(cardSearchKeys.search('mbappé', 'copa'), [result('09'), result('10')]);
  client.setQueryData(albumDetailKeys.detail('copa'), { counts: COUNTS_BEFORE });
  client.setQueryData<InfiniteData<AlbumCardsPage>>(albumDetailKeys.cards('copa', { tab: 'ALL' }), {
    pages: [{ data: [albumCard('09')], meta: { page: 1, pageSize: 24, total: 1, totalPages: 1 } }],
    pageParams: [1],
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe('useAddCardToCollection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA1 e CA3: a carta adicionada ganha o selo na busca, muda no álbum e as abas sobem', async () => {
    mocked.add.mockResolvedValue(ADDED);
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result: hook } = renderHook(() => useAddCardToCollection(), { wrapper });

    await act(() => hook.current.mutateAsync({ cardId: '09', quantity: 1 }));

    const search = client.getQueryData<CardSearchResult[]>(cardSearchKeys.search('mbappé', 'copa'));
    expect(search?.map(({ inCollection }) => inCollection)).toEqual([
      { status: 'OWNED', quantity: 1 },
      null,
    ]);
    const cards = client.getQueryData<InfiniteData<AlbumCardsPage>>(
      albumDetailKeys.cards('copa', { tab: 'ALL' }),
    );
    expect(cards?.pages[0]?.data[0]).toMatchObject({ status: 'OWNED', quantity: 1 });
    expect(client.getQueryData<CollectionAlbum>(albumDetailKeys.detail('copa'))?.counts).toEqual(
      COUNTS_AFTER,
    );
    expect(client.getQueryData(collectionCardsKeys.holding('09'))).toEqual(ADDED.card);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: albumDetailKeys.all });
  });

  it('R10: a carta avulsa não mexe nos detalhes de álbum em cache', async () => {
    mocked.add.mockResolvedValue({
      card: { cardId: 'avulsa', status: 'OWNED', quantity: 1 },
      album: null,
    });
    const { client, wrapper } = setup();
    const { result: hook } = renderHook(() => useAddCardToCollection(), { wrapper });

    await act(() => hook.current.mutateAsync({ cardId: 'avulsa', quantity: 1 }));

    expect(client.getQueryData<CollectionAlbum>(albumDetailKeys.detail('copa'))?.counts).toEqual(
      COUNTS_BEFORE,
    );
    expect(client.getQueryData(collectionCardsKeys.holding('avulsa'))).toMatchObject({
      status: 'OWNED',
    });
  });

  it('L12: se a API recusa, a busca e o estado da carta são lidos de novo', async () => {
    mocked.add.mockRejectedValue(new Error('409'));
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result: hook } = renderHook(() => useAddCardToCollection(), { wrapper });

    await act(() => hook.current.mutateAsync({ cardId: '09', quantity: 1 }).catch(() => undefined));

    expect(invalidate.mock.calls).toEqual([
      [{ queryKey: cardSearchKeys.all }],
      [{ queryKey: collectionCardsKeys.holding('09') }],
    ]);
  });
});

describe('useUpdateCardQuantity', () => {
  it('CCD036 CA2: a quantidade nova vai para a busca, o perfil e o álbum', async () => {
    mocked.updateQuantity.mockResolvedValue({
      card: { cardId: '09', status: 'DUPLICATE', quantity: 3 },
      album: {
        albumId: 'copa',
        progressPercentage: 81.48,
        counts: { ...COUNTS_AFTER, duplicateCards: 1 },
      },
    });
    const { client, wrapper } = setup();
    const { result: hook } = renderHook(() => useUpdateCardQuantity(), { wrapper });

    await act(() => hook.current.mutateAsync({ cardId: '09', quantity: 3 }));

    expect(mocked.updateQuantity.mock.calls).toEqual([[{ cardId: '09', quantity: 3 }]]);
    const search = client.getQueryData<CardSearchResult[]>(cardSearchKeys.search('mbappé', 'copa'));
    expect(search?.[0]?.inCollection).toEqual({ status: 'DUPLICATE', quantity: 3 });
    expect(client.getQueryData(collectionCardsKeys.holding('09'))).toMatchObject({ quantity: 3 });
  });
});

describe('useCollectionCardHolding', () => {
  it('R12: só lê o estado da carta quando está habilitado', async () => {
    mocked.holding.mockResolvedValue({ cardId: '09', status: 'DUPLICATE', quantity: 2 });
    const { wrapper } = setup();

    const disabled = renderHook(() => useCollectionCardHolding('09', false), { wrapper });
    const enabled = renderHook(() => useCollectionCardHolding('09', true), { wrapper });

    await waitFor(() => expect(enabled.result.current.data?.status).toBe('DUPLICATE'));
    expect(disabled.result.current.fetchStatus).toBe('idle');
    expect(mocked.holding).toHaveBeenCalledOnce();
  });
});

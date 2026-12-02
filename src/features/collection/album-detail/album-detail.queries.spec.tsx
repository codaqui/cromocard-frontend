import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { albumDetailApi } from './album-detail.api';
import {
  albumDetailKeys,
  useAlbumCards,
  useCollectionAlbum,
  useMarkCard,
} from './album-detail.queries';
import type {
  AlbumCard,
  AlbumCardsPage,
  CardMarking,
  CollectionCardStatus,
} from './album-detail.types';

vi.mock('./album-detail.api', () => ({
  albumDetailApi: { get: vi.fn(), cards: vi.fn(), mark: vi.fn() },
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const pageOf = (page: number, totalPages: number): AlbumCardsPage => ({
  data: [],
  meta: { page, pageSize: 24, total: totalPages * 24, totalPages },
});

const mocked = vi.mocked(albumDetailApi);

describe('useCollectionAlbum', () => {
  it('R11: busca o cabeçalho do álbum pelo id', async () => {
    mocked.get.mockResolvedValue({ albumId: 'copa' } as never);

    const { result } = renderHook(() => useCollectionAlbum('copa'), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual({ albumId: 'copa' }));
    expect(mocked.get).toHaveBeenCalledWith('copa');
  });
});

describe('useAlbumCards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.cards.mockImplementation((_albumId, _tab, page) => Promise.resolve(pageOf(page, 2)));
  });

  it('CA11: começa na página 1 e "Carregar mais" pede a próxima, até a última', async () => {
    const { result } = renderHook(() => useAlbumCards('copa', { tab: 'MISSING' }), { wrapper });

    await waitFor(() => expect(result.current.hasNextPage).toBe(true));
    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    expect(result.current.hasNextPage).toBe(false);
    expect(mocked.cards.mock.calls).toEqual([
      ['copa', { tab: 'MISSING' }, 1],
      ['copa', { tab: 'MISSING' }, 2],
    ]);
  });
});

const CARD_9: AlbumCard = {
  cardId: 'carta-9',
  number: '9',
  name: 'Carta 9',
  description: null,
  variant: null,
  frontImageUrl: null,
  status: 'MISSING',
  quantity: 0,
  averagePrice: null,
};

const markingOf = (status: CollectionCardStatus, quantity: number): CardMarking => ({
  card: { cardId: 'carta-9', status, quantity },
  album: {
    albumId: 'copa',
    progressPercentage: 81.48,
    counts: { all: 54, owned: 44, missing: 10, duplicateCards: 8, extraCopies: 8 },
  },
});

function cacheWithCard9() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(albumDetailKeys.detail('copa'), {
    albumId: 'copa',
    counts: { all: 54, owned: 43, missing: 11, duplicateCards: 7, extraCopies: 7 },
  });
  client.setQueryData(albumDetailKeys.cards('copa', { tab: 'ALL' }), {
    pages: [{ data: [CARD_9], meta: { page: 1, pageSize: 24, total: 1, totalPages: 1 } }],
    pageParams: [1],
  });
  return client;
}

const card9Of = (client: QueryClient) =>
  client.getQueryData<{ pages: AlbumCardsPage[] }>(albumDetailKeys.cards('copa', { tab: 'ALL' }))
    ?.pages[0]?.data[0];

describe('useMarkCard', () => {
  it('R10 e CCD034 R7: duas marcações seguidas vão na ordem dos cliques e só a última grava a resposta e recarrega as listas e as seleções', async () => {
    const client = cacheWithCard9();
    let answerFirst: (marking: CardMarking) => void = () => undefined;
    mocked.mark
      .mockReturnValueOnce(new Promise((resolve) => (answerFirst = resolve)))
      .mockResolvedValueOnce(markingOf('DUPLICATE', 2));
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(() => useMarkCard('copa', vi.fn()), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });

    act(() => {
      result.current.mutate({ card: CARD_9, status: 'OWNED' });
      result.current.mutate({
        card: { ...CARD_9, status: 'OWNED', quantity: 1 },
        status: 'DUPLICATE',
      });
    });
    await waitFor(() =>
      expect(card9Of(client)).toMatchObject({ status: 'DUPLICATE', quantity: 2 }),
    );
    answerFirst(markingOf('OWNED', 1));

    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2));
    expect(invalidate.mock.calls).toEqual([
      [{ queryKey: albumDetailKeys.cardLists('copa') }],
      [{ queryKey: albumDetailKeys.categories('copa') }],
    ]);
    expect(mocked.mark.mock.calls).toEqual([
      ['carta-9', 'OWNED'],
      ['carta-9', 'DUPLICATE'],
    ]);
    expect(card9Of(client)).toMatchObject({ status: 'DUPLICATE', quantity: 2 });
  });
});

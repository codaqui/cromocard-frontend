import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { albumDetailApi } from './album-detail.api';
import { useAlbumCards, useCollectionAlbum } from './album-detail.queries';
import type { AlbumCardsPage } from './album-detail.types';

vi.mock('./album-detail.api', () => ({ albumDetailApi: { get: vi.fn(), cards: vi.fn() } }));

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

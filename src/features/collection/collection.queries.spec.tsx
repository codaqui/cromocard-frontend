import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { collectionApi } from './collection.api';
import { collectionKeys, useCollectionCards, useCollectionSummary } from './collection.queries';

vi.mock('./collection.api', () => ({
  collectionApi: { getSummary: vi.fn(), listCards: vi.fn() },
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('collectionKeys', () => {
  it('a chave das cartas inclui os filtros', () => {
    expect(collectionKeys.cards({ page: 2, status: 'OWNED' })).toEqual([
      'collection',
      'cards',
      { page: 2, status: 'OWNED' },
    ]);
  });
});

describe('useCollectionSummary', () => {
  it('busca o resumo pela api', async () => {
    vi.mocked(collectionApi.getSummary).mockResolvedValue({ activeAlbums: 4 } as never);
    const { result } = renderHook(() => useCollectionSummary(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({ activeAlbums: 4 });
  });
});

describe('useCollectionCards', () => {
  it('busca a página de cartas com os filtros', async () => {
    const page = { data: [], meta: { page: 1, pageSize: 8, total: 0, totalPages: 0 } };
    vi.mocked(collectionApi.listCards).mockResolvedValue(page as never);
    const params = { page: 1, pageSize: 8, q: 'pika' };
    const { result } = renderHook(() => useCollectionCards(params), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(collectionApi.listCards).toHaveBeenCalledWith(params);
  });
});

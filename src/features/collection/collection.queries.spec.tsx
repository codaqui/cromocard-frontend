import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { PaginatedResponse } from '@/types/api';

import { collectionApi } from './collection.api';
import {
  collectionKeys,
  useCollectionCards,
  useCollectionSummary,
  useRemoveAlbum,
  useUpdateCollectionPrivacy,
} from './collection.queries';
import type {
  CollectionCardItem,
  CollectionCardsMeta,
  CollectionSummary,
} from './collection.types';

vi.mock('./collection.api', () => ({
  collectionApi: {
    getSummary: vi.fn(),
    listCards: vi.fn(),
    removeAlbum: vi.fn(),
    updatePrivacy: vi.fn(),
  },
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const summary: CollectionSummary = {
  collector: { firstName: 'Elisa', memberSince: '2026-10-01' },
  activeAlbums: 4,
  averageProgress: 70,
  cards: { total: 264, owned: 184, missing: 80, extraCopies: 28 },
  ownedLast7Days: 18,
  estimatedValue: { amount: '0.00', variationPercent: null },
  featuredAlbum: null,
};

const emptyPage: PaginatedResponse<CollectionCardItem, CollectionCardsMeta> = {
  data: [],
  meta: {
    page: 1,
    pageSize: 8,
    total: 0,
    totalPages: 0,
    counts: { all: 0, owned: 0, missing: 0, duplicateCards: 0 },
    categories: [],
  },
};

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
    vi.mocked(collectionApi.getSummary).mockResolvedValue(summary);
    const { result } = renderHook(() => useCollectionSummary(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(summary);
  });
});

describe('useCollectionCards', () => {
  it('busca a página de cartas com os filtros', async () => {
    vi.mocked(collectionApi.listCards).mockResolvedValue(emptyPage);
    const params = { page: 1, pageSize: 8, q: 'pika' };
    const { result } = renderHook(() => useCollectionCards(params), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(collectionApi.listCards).toHaveBeenCalledWith(params);
  });
});

describe('useRemoveAlbum (CCD011)', () => {
  it('R5 e R11: depois de remover, avisa quem chamou e invalida a lista, o resumo e as cartas', async () => {
    vi.mocked(collectionApi.removeAlbum).mockResolvedValue(undefined);
    const queryClient = new QueryClient();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const onRemoved = vi.fn();
    const { result } = renderHook(() => useRemoveAlbum(onRemoved), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });

    await act(() => result.current.mutateAsync('a1'));

    expect(vi.mocked(collectionApi.removeAlbum).mock.calls[0]?.[0]).toBe('a1');
    expect(onRemoved).toHaveBeenCalledOnce();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['collection'] });
    expect(onRemoved.mock.invocationCallOrder[0]).toBeLessThan(
      invalidate.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it('R7: se a API falha, não avisa nem invalida', async () => {
    vi.mocked(collectionApi.removeAlbum).mockRejectedValue(new Error('fora do ar'));
    const onRemoved = vi.fn();
    const { result } = renderHook(() => useRemoveAlbum(onRemoved), { wrapper });

    await act(() => result.current.mutateAsync('a1').catch(() => undefined));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(onRemoved).not.toHaveBeenCalled();
  });
});

describe('useUpdateCollectionPrivacy (CCD051 e CCD012)', () => {
  function renderUpdate(queryClient: QueryClient) {
    return renderHook(() => useUpdateCollectionPrivacy(), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });
  }

  it('uma gravação só atualiza a Privacidade e o modal de compartilhar, sem perder o link', async () => {
    vi.mocked(collectionApi.updatePrivacy).mockResolvedValue({ isPublic: true });
    const queryClient = new QueryClient();
    const sharing = { isPublic: false, shareLink: 'elisa', username: 'elisa' };
    queryClient.setQueryData(collectionKeys.sharing(), sharing);
    const { result } = renderUpdate(queryClient);

    await act(() => result.current.mutateAsync({ isPublic: true }));

    expect(queryClient.getQueryData(collectionKeys.privacy())).toEqual({ isPublic: true });
    expect(queryClient.getQueryData(collectionKeys.sharing())).toEqual({
      ...sharing,
      isPublic: true,
    });
  });

  it('sem o modal aberto antes, não cria um estado de compartilhamento pela metade', async () => {
    vi.mocked(collectionApi.updatePrivacy).mockResolvedValue({ isPublic: false });
    const queryClient = new QueryClient();
    const { result } = renderUpdate(queryClient);

    await act(() => result.current.mutateAsync({ isPublic: false }));

    expect(queryClient.getQueryData(collectionKeys.sharing())).toBeUndefined();
  });
});

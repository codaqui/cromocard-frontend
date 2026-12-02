import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { favoritesApi } from './favorites.api';
import {
  favoritesKeys,
  useFavoriteList,
  useFavoritesSummary,
  useSetFavorite,
} from './favorites.queries';
import { aFavoriteAlbum } from './favorites.fixtures';

vi.mock('./favorites.api', () => ({
  favoritesApi: { add: vi.fn(), remove: vi.fn(), list: vi.fn(), summary: vi.fn() },
}));

const api = vi.mocked(favoritesApi);
const copa = aFavoriteAlbum('copa', 'Copa do Mundo 2026');
const euro = aFavoriteAlbum('euro', 'Euro 2024');

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

function useAlbumsWithChanges() {
  return {
    list: useFavoriteList('albums', ''),
    summary: useFavoritesSummary(),
    change: useSetFavorite('albums'),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.summary.mockResolvedValue({ cards: 0, albums: 2, groups: 0, total: 2 });
  api.remove.mockResolvedValue();
  api.add.mockResolvedValue({ favorited: true });
});

describe('favorites.queries', () => {
  it('pede a próxima página só enquanto ela existe', async () => {
    api.list.mockImplementation((_target, _q, page) =>
      Promise.resolve({
        data: page === 1 ? [copa] : [euro],
        meta: { page, pageSize: 1, total: 2, totalPages: 2 },
      }),
    );
    const { result } = renderHook(() => useFavoriteList('albums', 'copa'), setup());

    await waitFor(() => expect(result.current.hasNextPage).toBe(true));
    await act(() => result.current.fetchNextPage());

    expect(api.list).toHaveBeenLastCalledWith('albums', 'copa', 2);
    await waitFor(() =>
      expect(result.current.data?.pages.flatMap(({ data }) => data)).toEqual([copa, euro]),
    );
    expect(result.current.hasNextPage).toBe(false);
  });

  it('remover marca o álbum como não favoritado, sem corpo no DELETE, e recarrega a lista e o resumo', async () => {
    api.list.mockResolvedValue({
      data: [copa],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(useAlbumsWithChanges, { wrapper });
    await waitFor(() => expect(result.current.list.isSuccess).toBe(true));
    await waitFor(() => expect(result.current.summary.isSuccess).toBe(true));

    await act(() => result.current.change.mutateAsync({ id: 'copa', favorited: false }));

    expect(api.remove).toHaveBeenCalledWith('albums', 'copa');
    expect(queryClient.getQueryData(favoritesKeys.status('albums', 'copa'))).toEqual({
      favorited: false,
    });
    await waitFor(() => expect(api.list).toHaveBeenCalledTimes(2));
    expect(api.summary).toHaveBeenCalledTimes(2);
  });

  it('favoritar guarda o estado que a API devolve', async () => {
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useSetFavorite('albums'), { wrapper });

    await act(() => result.current.mutateAsync({ id: 'euro', favorited: true }));

    expect(api.add).toHaveBeenCalledWith('albums', 'euro');
    expect(queryClient.getQueryData(favoritesKeys.status('albums', 'euro'))).toEqual({
      favorited: true,
    });
  });
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { favoritesApi } from '../favorites.api';
import { aFavoriteAlbum } from '../favorites.fixtures';
import { useFavoriteAlbumsPage } from './useFavoriteAlbumsPage';

vi.mock('../favorites.api', () => ({
  favoritesApi: { add: vi.fn(), remove: vi.fn(), list: vi.fn(), summary: vi.fn() },
}));

const api = vi.mocked(favoritesApi);
const euro = aFavoriteAlbum('euro', 'Euro 2024');

function renderPageHook() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(useFavoriteAlbumsPage, { wrapper });
}

beforeEach(() => {
  vi.clearAllMocks();
  api.list.mockResolvedValue({
    data: [euro],
    meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
  });
  api.remove.mockResolvedValue();
  api.add.mockResolvedValue({ favorited: true });
});

describe('useFavoriteAlbumsPage', () => {
  it('CA10: remover avisa com o título e oferece "Desfazer", que favorita de novo', async () => {
    const { result } = renderPageHook();

    act(() => result.current.remove(euro));

    await waitFor(() =>
      expect(result.current.notice?.message).toBe('Álbum “Euro 2024” removido dos favoritos'),
    );
    expect(api.remove).toHaveBeenCalledWith('albums', 'euro');
    expect(result.current.notice?.action?.label).toBe('Desfazer');

    act(() => result.current.notice?.action?.onClick());

    expect(result.current.notice).toBeNull();
    await waitFor(() => expect(api.add).toHaveBeenCalledWith('albums', 'euro'));
  });

  it('avisa quando a remoção falha, sem "Desfazer"', async () => {
    api.remove.mockRejectedValue(new Error('fora do ar'));
    const { result } = renderPageHook();

    act(() => result.current.remove(euro));

    await waitFor(() =>
      expect(result.current.notice).toEqual({
        message: 'Não foi possível atualizar os favoritos. Tente de novo.',
        tone: 'danger',
      }),
    );
  });

  it('avisa quando o "Desfazer" falha', async () => {
    api.add.mockRejectedValue(new Error('fora do ar'));
    const { result } = renderPageHook();
    act(() => result.current.remove(euro));
    await waitFor(() => expect(result.current.notice?.action).toBeDefined());

    act(() => result.current.notice?.action?.onClick());

    await waitFor(() =>
      expect(result.current.notice?.message).toBe(
        'Não foi possível atualizar os favoritos. Tente de novo.',
      ),
    );
  });
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { albumFilterApi } from './album-filter.api';
import { useCollectionCategories } from './album-filter.queries';

vi.mock('./album-filter.api', () => ({ albumFilterApi: { categories: vi.fn() } }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useCollectionCategories', () => {
  it('R7: traz as seleções do álbum com a quantidade possuída', async () => {
    const brasil = { id: 'brasil', name: 'Brasil', parentCategoryId: 'copa', ownedCount: 3 };
    vi.mocked(albumFilterApi).categories.mockResolvedValue([brasil]);

    const { result } = renderHook(() => useCollectionCategories('copa'), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual([brasil]));
    expect(albumFilterApi.categories).toHaveBeenCalledWith('copa');
  });
});

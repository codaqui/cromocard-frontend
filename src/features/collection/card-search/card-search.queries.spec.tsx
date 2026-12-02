import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { useCardSearch } from './card-search.queries';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn() } }));

const MBAPPE = {
  id: 'card-1',
  name: 'Kylian Mbappé',
  number: '09',
  variant: 'Refractor',
  frontImageUrl: null,
  album: { id: 'album-2026', title: 'Copa do Mundo 2026' },
  inCollection: null,
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useCardSearch', () => {
  beforeEach(() => {
    vi.mocked(api).get.mockReset().mockResolvedValue([MBAPPE]);
  });

  it('CA10: com 1 caractere a busca não roda', () => {
    const { result } = renderHook(() => useCardSearch(' m '), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(vi.mocked(api).get.mock.calls).toEqual([]);
  });

  it('CA1: com 2 caracteres ou mais busca o termo aparado e o álbum aberto', async () => {
    const { result } = renderHook(() => useCardSearch('  mbappé ', 'album-2026'), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual([MBAPPE]));
    expect(vi.mocked(api).get.mock.calls).toEqual([
      ['/cards/search', { q: 'mbappé', albumId: 'album-2026' }],
    ]);
  });
});

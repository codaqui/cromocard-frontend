import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { cardElementsApi } from './card-elements.api';
import { useCardElementOptions } from './card-elements.queries';

vi.mock('./card-elements.api', () => ({
  cardElementsApi: { rarities: vi.fn(), languages: vi.fn() },
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useCardElementOptions', () => {
  it('R2: começa com as listas vazias e traz as raridades e os idiomas', async () => {
    vi.mocked(cardElementsApi).rarities.mockResolvedValue([{ id: 'rara', name: 'Rara' }]);
    vi.mocked(cardElementsApi).languages.mockResolvedValue([{ id: 'pt', name: 'Português' }]);

    const { result } = renderHook(() => useCardElementOptions(), { wrapper });

    expect(result.current).toEqual({ rarities: [], languages: [] });
    await waitFor(() =>
      expect(result.current).toEqual({
        rarities: [{ id: 'rara', name: 'Rara' }],
        languages: [{ id: 'pt', name: 'Português' }],
      }),
    );
  });
});

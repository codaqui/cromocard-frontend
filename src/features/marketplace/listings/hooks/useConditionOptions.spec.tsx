import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { listingsApi } from '../listings.api';
import { conditions } from '../test/listingsFixtures';
import { useConditionOptions } from './useConditionOptions';

vi.mock('../listings.api', () => ({ listingsApi: { listConditions: vi.fn() } }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useConditionOptions', () => {
  it('fica pronto com as condições da API', async () => {
    vi.mocked(listingsApi.listConditions).mockResolvedValue(conditions);

    const { result } = renderHook(useConditionOptions, { wrapper });

    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.items).toEqual(conditions);
  });

  it('mostra o erro e tenta de novo', async () => {
    vi.mocked(listingsApi.listConditions).mockRejectedValueOnce(new Error('falhou'));
    vi.mocked(listingsApi.listConditions).mockResolvedValueOnce(conditions);
    const { result } = renderHook(useConditionOptions, { wrapper });
    await waitFor(() => expect(result.current.status).toBe('error'));

    result.current.retry();

    await waitFor(() => expect(result.current.status).toBe('ready'));
  });
});

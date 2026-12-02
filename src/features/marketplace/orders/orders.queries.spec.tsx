import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ordersApi } from './orders.api';
import { ordersKeys, useConfirmReceipt, useReportProblem } from './orders.queries';
import { completedOrder, deliveredOrder, ordersPage } from './test/orderFixtures';

vi.mock('./orders.api', () => ({
  ordersApi: { confirmReceipt: vi.fn(), reportProblem: vi.fn() },
}));

const listKey = ordersKeys.list({ page: 1 });

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(ordersKeys.detail('o-messi'), deliveredOrder);
  queryClient.setQueryData(listKey, ordersPage([]));
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

const isInvalidated = (queryClient: QueryClient, key: readonly unknown[]) =>
  queryClient.getQueryState(key)?.isInvalidated;

describe('orders mutations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CCD110 CA20: a confirmação grava o detalhe devolvido e marca o detalhe e as listas para recarregar', async () => {
    vi.mocked(ordersApi.confirmReceipt).mockResolvedValue(completedOrder);
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useConfirmReceipt('o-messi'), { wrapper });

    await act(() => result.current.mutateAsync());

    expect(ordersApi.confirmReceipt).toHaveBeenCalledWith('o-messi');
    expect(queryClient.getQueryData(ordersKeys.detail('o-messi'))).toEqual(completedOrder);
    expect(isInvalidated(queryClient, ordersKeys.detail('o-messi'))).toBe(true);
    expect(isInvalidated(queryClient, listKey)).toBe(true);
  });

  it('CCD110 CA17: o relato manda a descrição, grava o detalhe devolvido e marca as listas para recarregar', async () => {
    const reported = { ...deliveredOrder, canReportProblem: false, problemReportedAt: 'x' };
    vi.mocked(ordersApi.reportProblem).mockResolvedValue(reported);
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useReportProblem('o-messi'), { wrapper });

    await act(() => result.current.mutateAsync('Chegou amassada.'));

    expect(ordersApi.reportProblem).toHaveBeenCalledWith('o-messi', 'Chegou amassada.');
    expect(queryClient.getQueryData(ordersKeys.detail('o-messi'))).toEqual(reported);
    expect(isInvalidated(queryClient, listKey)).toBe(true);
  });

  it('CCD110 CA12: a confirmação que falha não mexe no detalhe guardado', async () => {
    vi.mocked(ordersApi.confirmReceipt).mockRejectedValue(new Error('502'));
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useConfirmReceipt('o-messi'), { wrapper });

    await act(() => result.current.mutateAsync().catch(() => undefined));

    expect(queryClient.getQueryData(ordersKeys.detail('o-messi'))).toEqual(deliveredOrder);
    expect(isInvalidated(queryClient, listKey)).toBe(false);
  });
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { adminOrdersApi } from './admin-orders.api';
import { adminOrdersKeys, useCancelAdminOrder, useReleaseAdminOrder } from './admin-orders.queries';
import {
  canceledOrder,
  completedOrder,
  deliveredOrder,
  ordersPage,
  ordersSummary,
} from './test/adminOrderFixtures';

vi.mock('./admin-orders.api', () => ({
  adminOrdersApi: { cancel: vi.fn(), release: vi.fn() },
}));

const listKey = adminOrdersKeys.list({ tab: 'ALL', period: '30', q: '', page: 1 });
const detailKey = adminOrdersKeys.detail('o-10482');

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(detailKey, deliveredOrder);
  queryClient.setQueryData(listKey, ordersPage());
  queryClient.setQueryData(adminOrdersKeys.summary(), ordersSummary);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

const isInvalidated = (queryClient: QueryClient, key: readonly unknown[]) =>
  queryClient.getQueryState(key)?.isInvalidated;

const closedError = new ApiError({
  status: 422,
  code: 'ORDER_ALREADY_CLOSED',
  message: 'Pedido encerrado: não há ações disponíveis.',
});

describe('admin orders mutations (CCD111)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA4: o cancelamento manda o motivo, grava o detalhe devolvido e recarrega a lista e os totais', async () => {
    vi.mocked(adminOrdersApi.cancel).mockResolvedValue(canceledOrder);
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useCancelAdminOrder('o-10482'), { wrapper });

    await act(() => result.current.mutateAsync('Carta chegou trocada.'));

    expect(adminOrdersApi.cancel).toHaveBeenCalledWith('o-10482', 'Carta chegou trocada.');
    expect(queryClient.getQueryData(detailKey)).toEqual(canceledOrder);
    expect(isInvalidated(queryClient, listKey)).toBe(true);
    expect(isInvalidated(queryClient, adminOrdersKeys.summary())).toBe(true);
  });

  it('CA6: o Liberar agora grava o pedido concluído e recarrega a lista e os totais', async () => {
    vi.mocked(adminOrdersApi.release).mockResolvedValue(completedOrder);
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useReleaseAdminOrder('o-10482'), { wrapper });

    await act(() => result.current.mutateAsync());

    expect(adminOrdersApi.release).toHaveBeenCalledWith('o-10482');
    expect(queryClient.getQueryData(detailKey)).toEqual(completedOrder);
    expect(isInvalidated(queryClient, adminOrdersKeys.summary())).toBe(true);
  });

  it('CA8, CA25: o cancelamento do pedido que já fechou recarrega o detalhe e a lista, para as ações sumirem', async () => {
    vi.mocked(adminOrdersApi.cancel).mockRejectedValue(closedError);
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useCancelAdminOrder('o-10482'), { wrapper });

    await act(() => result.current.mutateAsync('Motivo').catch(() => undefined));

    expect(isInvalidated(queryClient, detailKey)).toBe(true);
    expect(isInvalidated(queryClient, listKey)).toBe(true);
    expect(isInvalidated(queryClient, adminOrdersKeys.summary())).toBe(false);
  });

  it('CA26, CA27: a liberação que falha recarrega o detalhe, a lista e os totais, que passam a mostrar o repasse pendente', async () => {
    vi.mocked(adminOrdersApi.release).mockRejectedValue(
      new ApiError({ status: 422, code: 'STRIPE_ACCOUNT_NOT_READY', message: 'Conta não pronta.' }),
    );
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useReleaseAdminOrder('o-10482'), { wrapper });

    await act(() => result.current.mutateAsync().catch(() => undefined));

    expect(queryClient.getQueryData(detailKey)).toEqual(deliveredOrder);
    expect(isInvalidated(queryClient, detailKey)).toBe(true);
    expect(isInvalidated(queryClient, listKey)).toBe(true);
    expect(isInvalidated(queryClient, adminOrdersKeys.summary())).toBe(true);
  });

  it('CA11: a recusa da Stripe não mexe no detalhe nem recarrega nada', async () => {
    vi.mocked(adminOrdersApi.cancel).mockRejectedValue(
      new ApiError({ status: 502, code: 'PAYMENT_PROVIDER_ERROR', message: 'Stripe fora.' }),
    );
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useCancelAdminOrder('o-10482'), { wrapper });

    await act(() => result.current.mutateAsync('Motivo').catch(() => undefined));

    expect(queryClient.getQueryData(detailKey)).toEqual(deliveredOrder);
    expect(isInvalidated(queryClient, detailKey)).toBe(false);
    expect(isInvalidated(queryClient, listKey)).toBe(false);
  });
});

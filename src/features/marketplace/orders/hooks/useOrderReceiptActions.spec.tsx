import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { ordersApi } from '../orders.api';
import { completedOrder, orderWith } from '../test/orderFixtures';
import { useOrderReceiptActions } from './useOrderReceiptActions';

vi.mock('../orders.api', () => ({
  ordersApi: { confirmReceipt: vi.fn(), reportProblem: vi.fn() },
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const renderActions = () => renderHook(() => useOrderReceiptActions('o-messi'), { wrapper });

const apiError = (status: number, code: string, message: string) =>
  new ApiError({ status, code, message });

describe('useOrderReceiptActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CCD110 CA20: confirmado, fecha o diálogo e mostra "Recebimento confirmado. O valor foi liberado ao vendedor."', async () => {
    vi.mocked(ordersApi.confirmReceipt).mockResolvedValue(completedOrder);
    const { result } = renderActions();

    act(() => result.current.openConfirm());
    expect(result.current.dialog).toBe('confirm');
    act(() => result.current.confirm());

    await waitFor(() =>
      expect(result.current.notice).toBe(
        'Recebimento confirmado. O valor foi liberado ao vendedor.',
      ),
    );
    expect(result.current.dialog).toBeNull();
  });

  it('CCD110 CA12: no 502, o diálogo continua aberto com "Não foi possível confirmar agora. Tente de novo em instantes."', async () => {
    vi.mocked(ordersApi.confirmReceipt).mockRejectedValue(
      apiError(502, 'PAYMENT_PROVIDER_ERROR', 'A Stripe não respondeu.'),
    );
    const { result } = renderActions();

    act(() => result.current.openConfirm());
    act(() => result.current.confirm());

    await waitFor(() =>
      expect(result.current.confirmError).toBe(
        'Não foi possível confirmar agora. Tente de novo em instantes.',
      ),
    );
    expect(result.current.dialog).toBe('confirm');
    expect(result.current.notice).toBeNull();
  });

  it('CCD110 CA21: no 422, o diálogo mostra a mensagem da API', async () => {
    vi.mocked(ordersApi.confirmReceipt).mockRejectedValue(
      apiError(422, 'PAYMENT_CHARGE_MISSING', 'Não encontramos a cobrança deste pedido.'),
    );
    const { result } = renderActions();

    act(() => result.current.openConfirm());
    act(() => result.current.confirm());

    await waitFor(() =>
      expect(result.current.confirmError).toBe('Não encontramos a cobrança deste pedido.'),
    );
  });

  it('CCD110 CA6: fechar o diálogo limpa o erro para a próxima vez', async () => {
    vi.mocked(ordersApi.confirmReceipt).mockRejectedValue(new Error('falhou'));
    const { result } = renderActions();

    act(() => result.current.openConfirm());
    act(() => result.current.confirm());
    await waitFor(() => expect(result.current.confirmError).toBeDefined());
    act(() => result.current.close());

    expect(result.current.dialog).toBeNull();
    await waitFor(() => expect(result.current.confirmError).toBeUndefined());
  });

  it('CCD110 CA17: relatado, fecha o modal e mostra "Problema relatado. O pagamento fica retido até o suporte analisar."', async () => {
    vi.mocked(ordersApi.reportProblem).mockResolvedValue(
      orderWith({ canReportProblem: false, problemReportedAt: '2026-11-21T13:00:00Z' }),
    );
    const { result } = renderActions();

    act(() => result.current.openProblem());
    expect(result.current.dialog).toBe('problem');
    act(() => result.current.report('Chegou amassada.'));

    await waitFor(() =>
      expect(result.current.notice).toBe(
        'Problema relatado. O pagamento fica retido até o suporte analisar.',
      ),
    );
    expect(ordersApi.reportProblem).toHaveBeenCalledWith('o-messi', 'Chegou amassada.');
    expect(result.current.dialog).toBeNull();
  });

  it('CCD110 CA18: o relato recusado mostra a mensagem da API e deixa o modal aberto', async () => {
    vi.mocked(ordersApi.reportProblem).mockRejectedValue(
      apiError(422, 'PROBLEM_ALREADY_REPORTED', 'O problema deste pedido já foi relatado.'),
    );
    const { result } = renderActions();

    act(() => result.current.openProblem());
    act(() => result.current.report('De novo.'));

    await waitFor(() =>
      expect(result.current.reportError).toBe('O problema deste pedido já foi relatado.'),
    );
    expect(result.current.dialog).toBe('problem');
  });

  it('fecha o aviso de sucesso', async () => {
    vi.mocked(ordersApi.confirmReceipt).mockResolvedValue(completedOrder);
    const { result } = renderActions();

    act(() => result.current.confirm());
    await waitFor(() => expect(result.current.notice).not.toBeNull());
    act(() => result.current.dismissNotice());

    expect(result.current.notice).toBeNull();
  });
});

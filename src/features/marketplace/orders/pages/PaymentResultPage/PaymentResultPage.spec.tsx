import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { LISTING_ID, ORDER_ID, order } from '../../test/checkoutFixtures';
import { PaymentResultPage } from './PaymentResultPage';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

function renderPage(outcome: 'sucesso' | 'cancelado') {
  return renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath: `/pedidos/${ORDER_ID}/pagamento?retorno=${outcome}`,
    routes: [
      { path: '/pedidos/:id/pagamento', element: <PaymentResultPage /> },
      { path: '/anuncios/:id/checkout', element: <p>Checkout de novo</p> },
    ],
  });
}

describe('PaymentResultPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('CA3: pedido pago mostra "Pagamento confirmado" com o número, a carta, o total e o prazo', async () => {
    api.get.mockResolvedValue(order('PAID'));
    renderPage('sucesso');

    expect(await screen.findByRole('heading', { name: 'Pagamento confirmado' })).toBeVisible();
    expect(screen.getByText('Pedido #PED-00001 • Lionel Messi • R$ 1.788,40')).toBeVisible();
    expect(screen.getByText(/O vendedor tem até 2 dias para enviar a carta/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ver pedido' })).toHaveAttribute(
      'href',
      `/pedidos/${ORDER_ID}`,
    );
    expect(screen.getByRole('link', { name: 'Continuar comprando' })).toHaveAttribute(
      'href',
      '/pesquisar',
    );
  });

  it('CA24: aguardando o webhook mostra "Confirmando o pagamento…" e troca quando o pedido fica pago', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    api.get.mockResolvedValueOnce(order('AWAITING_PAYMENT')).mockResolvedValue(order('PAID'));
    renderPage('sucesso');

    expect(await screen.findByRole('heading', { name: 'Confirmando o pagamento…' })).toBeVisible();
    await act(() => vi.advanceTimersByTimeAsync(2100));

    expect(await screen.findByRole('heading', { name: 'Pagamento confirmado' })).toBeVisible();
  });

  it('CA24: sem confirmação em 30 s, avisa que pode levar alguns minutos e mostra "Ver pedido"', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    api.get.mockResolvedValue(order('AWAITING_PAYMENT'));
    renderPage('sucesso');
    await screen.findByRole('heading', { name: 'Confirmando o pagamento…' });

    await act(() => vi.advanceTimersByTimeAsync(30_000));

    expect(screen.getByText(/A confirmação pode levar alguns minutos/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ver pedido' })).toBeVisible();
  });

  it('R27: depois dos 30 s, a consulta ao pedido para', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    api.get.mockResolvedValue(order('AWAITING_PAYMENT'));
    renderPage('sucesso');
    await screen.findByRole('heading', { name: 'Confirmando o pagamento…' });
    await act(() => vi.advanceTimersByTimeAsync(32_000));
    const callsAtDeadline = api.get.mock.calls.length;

    await act(() => vi.advanceTimersByTimeAsync(20_000));

    expect(callsAtDeadline).toBeGreaterThan(1);
    expect(api.get).toHaveBeenCalledTimes(callsAtDeadline);
  });

  it('R19: se a Stripe não expirou a sessão, acompanha o pedido até o webhook decidir', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    api.post.mockResolvedValue(order('AWAITING_PAYMENT'));
    api.get.mockResolvedValue(order('AWAITING_PAYMENT'));
    renderPage('cancelado');
    expect(await screen.findByRole('heading', { name: 'Confirmando o pagamento…' })).toBeVisible();

    api.get.mockResolvedValue(order('CANCELED'));
    await act(() => vi.advanceTimersByTimeAsync(2100));

    expect(await screen.findByRole('heading', { name: 'Pagamento não concluído' })).toBeVisible();
  });

  it('R19: sem decisão em 30 s depois do cancelamento, avisa e mostra "Ver pedido"', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    api.post.mockResolvedValue(order('AWAITING_PAYMENT'));
    api.get.mockResolvedValue(order('AWAITING_PAYMENT'));
    renderPage('cancelado');
    await screen.findByRole('heading', { name: 'Confirmando o pagamento…' });

    await act(() => vi.advanceTimersByTimeAsync(30_000));

    expect(screen.getByText(/A confirmação pode levar alguns minutos/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ver pedido' })).toBeVisible();
  });

  it('o resultado fica numa região que o leitor de tela anuncia', async () => {
    api.get.mockResolvedValue(order('PAID'));
    renderPage('sucesso');

    const heading = await screen.findByRole('heading', { name: 'Pagamento confirmado' });
    expect(heading.closest('[aria-live="polite"]')).not.toBeNull();
  });

  it('CA11: na volta pelo cancel_url, cancela o pedido e mostra "Pagamento não concluído"', async () => {
    api.get.mockResolvedValue(order('AWAITING_PAYMENT'));
    api.post.mockResolvedValue(order('CANCELED'));
    renderPage('cancelado');

    expect(await screen.findByRole('heading', { name: 'Pagamento não concluído' })).toBeVisible();
    expect(api.post).toHaveBeenCalledExactlyOnceWith(`/orders/${ORDER_ID}/cancel-checkout`);
    expect(screen.getByText('Pedido #PED-00001 cancelado: pagamento não concluído')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Voltar ao anúncio' })).toHaveAttribute(
      'href',
      `/anuncios/${LISTING_ID}`,
    );
  });

  it('CA11: "Tentar de novo" abre o checkout do mesmo anúncio', async () => {
    api.get.mockResolvedValue(order('CANCELED'));
    renderPage('sucesso');

    const retry = await screen.findByRole('link', { name: 'Tentar de novo' });
    expect(retry).toHaveAttribute('href', `/anuncios/${LISTING_ID}/checkout`);
  });

  it('R14: o pedido que não carrega mostra o erro', async () => {
    api.get.mockRejectedValue(new ApiError({ status: 404, code: 'ORDER_NOT_FOUND', message: 'x' }));
    renderPage('sucesso');

    expect(await screen.findByText('Não foi possível carregar o pedido.')).toBeVisible();
  });
});

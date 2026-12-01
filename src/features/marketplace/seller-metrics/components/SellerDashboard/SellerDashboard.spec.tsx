import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { salesSummaryOf } from '../../sales-summary.fixture';
import { SellerDashboard } from './SellerDashboard';

const salesSummary = vi.hoisted(() => vi.fn());
const topCards = vi.hoisted(() => vi.fn());

vi.mock('../../seller-metrics.api', () => ({ sellerMetricsApi: { salesSummary, topCards } }));

function renderDashboard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <SellerDashboard empty={{ message: 'Sem vendas.' }} />
    </QueryClientProvider>,
  );
}

const lastCallOf = (mock: typeof salesSummary) => mock.mock.calls.at(-1)?.[0] as unknown;

describe('SellerDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    salesSummary.mockResolvedValue(salesSummaryOf());
    topCards.mockResolvedValue({
      data: [],
      meta: { limit: 5, sort: 'revenue', hasSalesEver: true },
    });
  });

  it('CA11: abre em "Este Mês" e mostra o intervalo', async () => {
    renderDashboard();

    expect(await screen.findByText(/^Intervalo: 01 Nov, 2026/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Este Mês' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(salesSummary).toHaveBeenCalledWith({ period: 'month' });
    expect(topCards).toHaveBeenCalledWith({ period: 'month', sort: 'revenue' });
  });

  it('CA11: trocar o período muda cartões, gráfico e ranking', async () => {
    renderDashboard();
    await screen.findByRole('region', { name: 'Total de Vendas' });

    await userEvent.click(screen.getByRole('button', { name: 'Hoje' }));

    await waitFor(() => expect(lastCallOf(salesSummary)).toEqual({ period: 'today' }));
    expect(lastCallOf(topCards)).toEqual({ period: 'today', sort: 'revenue' });
  });

  it('CA6: mostra o carregamento', () => {
    salesSummary.mockReturnValue(new Promise(() => {}));
    renderDashboard();

    expect(screen.getByText('Carregando as suas vendas…')).toBeInTheDocument();
  });

  it('CA6: mostra o erro e tenta de novo', async () => {
    salesSummary.mockRejectedValueOnce(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Falhou' }),
    );
    renderDashboard();

    expect(await screen.findByText('Não foi possível carregar as suas vendas')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('region', { name: 'Total de Vendas' })).toBeInTheDocument();
  });
});

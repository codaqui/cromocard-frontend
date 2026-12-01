import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { sellerMetricsApi } from '../../seller-metrics.api';
import type { TopCard } from '../../seller-metrics.types';
import { TopCardsTable } from './TopCardsTable';

vi.mock('../../seller-metrics.api', () => ({ sellerMetricsApi: { topCards: vi.fn() } }));

const topCard = (position: number, name: string, [units, revenue]: [number, string]): TopCard => ({
  position,
  unitsSold: units,
  averagePrice: (Number(revenue) / units).toFixed(2),
  revenue,
  card: { id: name, name, number: 'SV107', frontImageUrl: null, album: { title: 'Destinos' } },
  condition: { name: 'Mint' },
});

const CA1 = [
  topCard(1, 'Charizard', [8, '6400.00']),
  topCard(2, 'Messi', [6, '4200.00']),
  topCard(3, 'Suicune', [15, '3600.00']),
];

const CA9 = [
  topCard(1, 'Suicune', [15, '3600.00']),
  topCard(2, 'Charizard', [8, '6400.00']),
  topCard(3, 'Messi', [6, '4200.00']),
];

const pageOf = (data: TopCard[], hasSalesEver = data.length > 0) => ({
  data,
  meta: { limit: 5, sort: 'revenue' as const, hasSalesEver },
});

function renderTable() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <TopCardsTable />
    </QueryClientProvider>,
  );
}

const rowTexts = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.textContent);

const cardNames = () => rowTexts().map((text) => /Charizard|Messi|Suicune/.exec(text ?? '')?.[0]);

describe('TopCardsTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(sellerMetricsApi.topCards).mockResolvedValue(pageOf(CA1));
  });

  it('CA1: lista as cartas com posição, condição, vendas, preço médio e faturamento', async () => {
    renderTable();

    expect(await screen.findByText('Charizard #SV107')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cartas mais vendidas' })).toBeInTheDocument();
    expect(screen.getByText('As cartas que mais venderam no período.')).toBeInTheDocument();
    const [first] = screen.getAllByRole('row').slice(1);
    const cells = within(first as HTMLElement);
    expect(cells.getByText('1')).toBeInTheDocument();
    expect(cells.getByText('Mint')).toBeInTheDocument();
    expect(cells.getByText('8 vendidas')).toBeInTheDocument();
    expect(cells.getByText('R$ 800,00')).toBeInTheDocument();
    expect(cells.getByText('R$ 6.400,00')).toBeInTheDocument();
    expect(cardNames()).toEqual(['Charizard', 'Messi', 'Suicune']);
  });

  it('CA1: pede o mês atual ordenado pelo faturamento', async () => {
    renderTable();
    await screen.findByText('Charizard #SV107');

    expect(vi.mocked(sellerMetricsApi.topCards).mock.calls[0]?.[0]).toEqual({
      period: 'month',
      sort: 'revenue',
    });
  });

  it('CA9: "Unidades vendidas" pede e mostra o ranking pelas unidades', async () => {
    vi.mocked(sellerMetricsApi.topCards).mockImplementation(({ sort }) =>
      Promise.resolve(pageOf(sort === 'units' ? CA9 : CA1)),
    );
    renderTable();
    await screen.findByText('Charizard #SV107');

    await userEvent.selectOptions(screen.getByLabelText('Ordenar por:'), 'Unidades vendidas');

    await waitFor(() => expect(cardNames()).toEqual(['Suicune', 'Charizard', 'Messi']));
    expect(vi.mocked(sellerMetricsApi.topCards).mock.lastCall?.[0]).toEqual({
      period: 'month',
      sort: 'units',
    });
  });

  it('CA4: quem nunca vendeu vê "Nenhuma carta vendida ainda."', async () => {
    vi.mocked(sellerMetricsApi.topCards).mockResolvedValue(pageOf([], false));
    renderTable();

    expect(await screen.findByText('Nenhuma carta vendida ainda.')).toBeInTheDocument();
  });

  it('CA4: sem vendas no período, vê o texto do período', async () => {
    vi.mocked(sellerMetricsApi.topCards).mockResolvedValue(pageOf([], true));
    renderTable();

    expect(
      await screen.findByText(
        'Não há dados suficientes para formar o ranking no período escolhido',
      ),
    ).toBeInTheDocument();
  });

  it('CA6: mostra o carregamento enquanto a API responde', () => {
    vi.mocked(sellerMetricsApi.topCards).mockReturnValue(new Promise(() => {}));
    renderTable();

    expect(screen.getByText('Carregando as cartas mais vendidas…')).toBeInTheDocument();
  });

  it('CA6: se a API falhar, mostra o erro e tenta de novo', async () => {
    vi.mocked(sellerMetricsApi.topCards).mockRejectedValueOnce(new Error('falhou'));
    renderTable();

    expect(
      await screen.findByText('Não foi possível carregar as cartas mais vendidas'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText('Charizard #SV107')).toBeInTheDocument();
  });

  it('carta sem número, sem coleção, sem condição e com imagem', async () => {
    const plain: TopCard = {
      ...topCard(1, 'Mox Diamond', [1, '320.00']),
      card: {
        id: 'mox',
        name: 'Mox Diamond',
        number: null,
        frontImageUrl: 'https://cdn/mox.png',
        album: null,
      },
      condition: null,
    };
    vi.mocked(sellerMetricsApi.topCards).mockResolvedValue(pageOf([plain]));
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <TopCardsTable />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Mox Diamond')).toBeInTheDocument();
    expect(screen.getByText('1 vendida')).toBeInTheDocument();
    expect(container.querySelector('img[src="https://cdn/mox.png"]')).not.toBeNull();
  });
});

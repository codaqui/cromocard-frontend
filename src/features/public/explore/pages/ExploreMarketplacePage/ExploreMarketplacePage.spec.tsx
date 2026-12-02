import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { PublicListing } from '@/types/public-listing';

import { exploreApi } from '../../explore.api';
import type { ExploreFilters } from '../../explore.types';
import { ExploreMarketplacePage } from './ExploreMarketplacePage';

vi.mock('../../explore.api', () => ({
  EXPLORE_PAGE_SIZE: 8,
  exploreApi: {
    listings: vi.fn(),
    defaultCategories: vi.fn(),
    cardConditions: vi.fn(),
    sellers: vi.fn(),
  },
}));

const POKEMON = { id: '0193a1b2-0000-7000-8000-000000000001', name: 'Pokémon' };
const FUTEBOL = { id: 'c2', name: 'Futebol' };

const listing = (index: number): PublicListing => ({
  id: `l${index}`,
  price: '380.00',
  imageUrl: null,
  card: { id: `card-${index}`, name: `Carta ${index}` },
  category: index % 2 === 0 ? POKEMON : FUTEBOL,
  album: null,
  condition: { id: '0193a1b2-0000-7000-8000-000000000002', name: 'Near Mint' },
  seller: { id: 's1', username: 'rodrigo_slabs' },
});

const ALL = Array.from({ length: 20 }, (_, index) => listing(index));

function pageOf(filters: ExploreFilters, page: number) {
  const matching = ALL.filter(
    ({ category }) => !filters.categoryId || category?.id === filters.categoryId,
  );
  const data = matching.slice((page - 1) * 8, page * 8);
  return {
    data,
    meta: { page, pageSize: 8, total: matching.length, totalPages: Math.ceil(matching.length / 8) },
  };
}

function renderExplore(query = '') {
  return renderWithProviders({
    routes: [
      { path: paths.marketplace, element: <ExploreMarketplacePage /> },
      { path: paths.listingDetail, element: <h1>Detalhe do anúncio</h1> },
    ],
    initialPath: `${paths.marketplace}${query}`,
  });
}

const cards = () => screen.getAllByRole('link');
const lastFilters = () => vi.mocked(exploreApi.listings).mock.lastCall?.[0];

describe('ExploreMarketplacePage', () => {
  beforeEach(() => {
    vi.mocked(exploreApi.listings).mockImplementation((filters, page) =>
      Promise.resolve(pageOf(filters, page)),
    );
    vi.mocked(exploreApi.defaultCategories).mockResolvedValue([POKEMON, FUTEBOL]);
    vi.mocked(exploreApi.cardConditions).mockResolvedValue([
      { id: '0193a1b2-0000-7000-8000-000000000002', name: 'Near Mint' },
    ]);
  });

  it('CA1: mostra o cabeçalho, o total e os 8 primeiros anúncios', async () => {
    renderExplore();

    expect(await screen.findByText('20 anúncios')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Explorar marketplace' })).toBeInTheDocument();
    expect(screen.getByText('Marketplace')).toBeInTheDocument();
    expect(cards()).toHaveLength(8);
    expect(screen.getByRole('button', { name: 'Carregar mais cartas' })).toBeInTheDocument();
  });

  it('CA2: "Carregar mais cartas" duas vezes chega aos 20 anúncios', async () => {
    renderExplore();
    const more = await screen.findByRole('button', { name: 'Carregar mais cartas' });

    await userEvent.click(more);
    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais cartas' }));

    await vi.waitFor(() => expect(cards()).toHaveLength(20));
    expect(screen.queryByRole('button', { name: 'Carregar mais cartas' })).not.toBeInTheDocument();
  });

  it('CA3: a categoria filtra a lista e vira etiqueta; o "✕" volta para todas', async () => {
    renderExplore();
    await screen.findByText('20 anúncios');
    await screen.findByRole('option', { name: 'Pokémon' });

    await userEvent.selectOptions(screen.getByLabelText('Categoria:'), 'Pokémon');

    expect(await screen.findByText('10 anúncios')).toBeInTheDocument();
    expect(lastFilters()).toMatchObject({ categoryId: '0193a1b2-0000-7000-8000-000000000001' });
    await userEvent.click(screen.getByRole('button', { name: 'Remover filtro Pokémon' }));
    expect(await screen.findByText('20 anúncios')).toBeInTheDocument();
  });

  it('CA6, CA16: ordena por mais recentes e troca para menor preço', async () => {
    renderExplore();
    await screen.findByText('20 anúncios');

    expect(screen.getByLabelText('Ordenar:')).toHaveValue('-createdAt');
    await userEvent.selectOptions(screen.getByLabelText('Ordenar:'), 'Menor preço');

    await vi.waitFor(() => expect(lastFilters()).toMatchObject({ sort: 'price' }));
  });

  it('CA15: o link "Limpar filtros" ao lado das etiquetas tira todos os filtros', async () => {
    renderExplore('?categoria=0193a1b2-0000-7000-8000-000000000001&ordem=maior-preco');
    await screen.findByText('10 anúncios');
    const panel = screen.getByRole('region', { name: 'Filtros' });

    await userEvent.click(within(panel).getByRole('button', { name: 'Limpar filtros' }));

    expect(await screen.findByText('20 anúncios')).toBeInTheDocument();
    expect(lastFilters()).toEqual({ sort: '-price' });
  });

  it('CA8: sem resultado, mostra o vazio, "0 anúncios" e "Limpar filtros"', async () => {
    vi.mocked(exploreApi.listings).mockResolvedValueOnce({
      data: [],
      meta: { page: 1, pageSize: 8, total: 0, totalPages: 0 },
    });
    renderExplore('?categoria=0193a1b2-0000-7000-8000-000000000001');

    expect(
      await screen.findByRole('heading', { name: 'Nenhum anúncio encontrado' }),
    ).toBeInTheDocument();
    expect(screen.getByText('0 anúncios')).toBeInTheDocument();
    const empty = screen.getByRole('heading', { name: 'Nenhum anúncio encontrado' }).parentElement;
    await userEvent.click(
      within(empty as HTMLElement).getByRole('button', { name: 'Limpar filtros' }),
    );

    expect(await screen.findByText('20 anúncios')).toBeInTheDocument();
  });

  it('CA7: o anúncio abre o detalhe', async () => {
    renderExplore();
    await screen.findByText('20 anúncios');

    await userEvent.click(cards()[0] as HTMLElement);

    expect(await screen.findByRole('heading', { name: 'Detalhe do anúncio' })).toBeInTheDocument();
  });

  it('L10: mostra o erro quando a API falha', async () => {
    vi.mocked(exploreApi.listings).mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'falhou' }),
    );
    renderExplore();

    expect(await screen.findByText('Não foi possível carregar os anúncios.')).toBeInTheDocument();
  });

  it('CA1, CA9: escolher o vendedor filtra os anúncios e mostra o chip que desfaz o filtro', async () => {
    const tiago = {
      id: '0193a1b2-0000-7000-8000-0000000000aa',
      username: 'tiago_trocas',
      avatarUrl: null,
      location: null,
      activeListingsCount: 1,
    };
    vi.mocked(exploreApi.sellers).mockResolvedValue({
      data: [tiago],
      meta: { page: 1, pageSize: 8, total: 1, totalPages: 1 },
    });
    renderExplore();
    await screen.findAllByRole('link');

    await userEvent.click(screen.getByRole('button', { name: /Vendedor:\s*Todos/ }));
    await userEvent.type(screen.getByLabelText('Buscar vendedor'), 'tiago');
    await userEvent.click(await screen.findByRole('button', { name: /tiago_trocas/ }));

    expect(
      await screen.findByRole('button', { name: /^Vendedor:\s*tiago_trocas$/ }),
    ).toBeInTheDocument();
    expect(lastFilters()).toMatchObject({ sellerId: tiago.id, sellerName: 'tiago_trocas' });
    await userEvent.click(
      screen.getByRole('button', { name: 'Remover filtro Vendedor: tiago_trocas' }),
    );
    expect(await screen.findByRole('button', { name: /Vendedor:\s*Todos/ })).toBeInTheDocument();
  });

  it('CA3: vendedor sem anúncio ativo mostra o aviso do vendedor, como no frame 1226-2142', async () => {
    vi.mocked(exploreApi.listings).mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 8, total: 0, totalPages: 0 },
    });
    renderExplore('?vendedorId=0193a1b2-0000-7000-8000-0000000000aa&vendedor=tiago_novo');

    expect(
      await screen.findByRole('heading', { name: 'Este vendedor não possui anúncios ativos.' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Escolha outro vendedor ou limpe os filtros para ver todos os anúncios.'),
    ).toBeInTheDocument();
  });
});

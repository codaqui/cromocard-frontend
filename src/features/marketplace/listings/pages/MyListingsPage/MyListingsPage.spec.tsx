import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';

import { listingsApi } from '../../listings.api';
import type { SellerListing, SellerListingsParams } from '../../listings.types';
import { MyListingsPage } from './MyListingsPage';

vi.mock('../../listings.api', () => ({
  listingsApi: { listMine: vi.fn(), getEligibility: vi.fn() },
}));
vi.mock('@/lib/http', () => ({ api: { post: vi.fn(() => new Promise(() => {})) } }));

const counts = { active: 2, paused: 1, soldOut: 1, activeThisWeek: 1 };

const listing = (id: string, name: string): SellerListing => ({
  id,
  status: 'ACTIVE',
  soldOut: false,
  price: '100.00',
  availableQuantity: 1,
  createdAt: '2026-11-29T12:00:00.000Z',
  card: { id: `c-${id}`, name, frontImageUrl: null, album: null },
  condition: { id: 'm', name: 'Mint' },
});

function pageOf(items: SellerListing[], total = items.length, totalPages = 1) {
  return { data: items, meta: { page: 1, pageSize: 20, total, totalPages, counts } };
}

const lastParams = () => vi.mocked(listingsApi.listMine).mock.lastCall?.[0] as SellerListingsParams;

function renderPage(path = '/vendedor/anuncios') {
  renderWithProviders({
    initialPath: path,
    routes: [{ path: '/vendedor/anuncios', element: <MyListingsPage /> }],
  });
}

describe('MyListingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingsApi.listMine).mockResolvedValue(
      pageOf([listing('1', 'Charizard'), listing('2', 'Messi')]),
    );
  });

  it('CA8: mostra o cabeçalho, os cartões e as abas com os totais', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Meus Anúncios' })).toBeInTheDocument();
    expect(screen.getByText('• 2 ativos • 1 pausados')).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Todos (4)',
      'Ativos (2)',
      'Pausados (1)',
      'Esgotados (1)',
    ]);
    expect(screen.getByText('Mostrando 2 de 2 anúncios')).toBeInTheDocument();
    expect(lastParams()).toEqual({ sort: '-createdAt', page: 1, pageSize: 20 });
  });

  it('CA11: aberta pelo indicador com ?aba=ativos, já pede e destaca a aba Ativos', async () => {
    renderPage('/vendedor/anuncios?aba=ativos');

    expect(await screen.findByRole('tab', { name: 'Ativos (2)' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(lastParams()).toMatchObject({ status: 'ACTIVE' });
  });

  it('CA8: voltar para Todos tira a aba da URL e pede todos os anúncios', async () => {
    renderPage('/vendedor/anuncios?aba=ativos');

    await userEvent.click(await screen.findByRole('tab', { name: 'Todos (4)' }));

    await waitFor(() => expect(lastParams()).not.toHaveProperty('status'));
  });

  it('CCD084: sem conta Stripe pronta, o Criar Novo Anúncio oferece conectar a conta', async () => {
    vi.mocked(listingsApi.getEligibility).mockResolvedValue({
      canCreate: false,
      stripeAccountReady: false,
      hasPrimaryAddress: true,
    });
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /Criar Novo Anúncio/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Conectar conta Stripe' }));

    expect(vi.mocked(api).post.mock.calls[0]?.[0]).toContain('onboarding-link');
  });

  it('CA3: na aba Ativos vazia, mostra a mensagem do caso de uso', async () => {
    vi.mocked(listingsApi.listMine).mockResolvedValue(pageOf([]));
    renderPage('/vendedor/anuncios?aba=ativos');

    expect(await screen.findByText('Não existem anúncios ativos no momento.')).toBeInTheDocument();
  });

  it('CA8: trocar de aba pede a aba nova e volta para a primeira página', async () => {
    renderPage();

    await userEvent.click(await screen.findByRole('tab', { name: 'Esgotados (1)' }));

    await waitFor(() => expect(lastParams()).toMatchObject({ status: 'SOLD_OUT', page: 1 }));
  });

  it('CA9: a busca pede os anúncios pelo termo digitado', async () => {
    renderPage();

    await userEvent.type(
      await screen.findByRole('searchbox', { name: 'Buscar por carta ou coleção' }),
      'chari',
    );

    await waitFor(() => expect(lastParams()).toMatchObject({ q: 'chari' }), { timeout: 2000 });
  });

  it('CA10: escolher "Menor preço" pede a lista ordenada pelo preço', async () => {
    renderPage();

    await userEvent.selectOptions(
      await screen.findByRole('combobox', { name: 'Ordenar' }),
      'price',
    );

    await waitFor(() => expect(lastParams()).toMatchObject({ sort: 'price' }));
  });

  it('R4: muda de página pela paginação', async () => {
    vi.mocked(listingsApi.listMine).mockResolvedValue(pageOf([listing('1', 'Charizard')], 25, 2));
    renderPage();

    const pagination = await screen.findByRole('navigation');
    await userEvent.click(within(pagination).getByRole('button', { name: /2/ }));

    await waitFor(() => expect(lastParams()).toMatchObject({ page: 2 }));
  });

  it('CA5: enquanto carrega mostra o carregamento, e não a lista vazia', () => {
    vi.mocked(listingsApi.listMine).mockReturnValue(new Promise(() => {}));
    renderPage('/vendedor/anuncios?aba=ativos');

    expect(screen.getByText('Carregando os seus anúncios…')).toHaveAttribute('role', 'status');
    expect(screen.queryByText('Não existem anúncios ativos no momento.')).not.toBeInTheDocument();
  });

  it('CA5: se a busca falhar, mostra o erro e tenta de novo', async () => {
    vi.mocked(listingsApi.listMine).mockRejectedValueOnce(new Error('falhou'));
    renderPage('/vendedor/anuncios?aba=ativos');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os seus anúncios',
    );
    expect(screen.queryByText('Não existem anúncios ativos no momento.')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText('Charizard')).toBeInTheDocument();
  });
});
